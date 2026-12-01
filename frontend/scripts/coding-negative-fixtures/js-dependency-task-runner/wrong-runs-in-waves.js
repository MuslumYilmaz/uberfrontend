// Wrong: runs the tasks level by level with Promise.all, so a task waits for the whole level before it, slow tasks
// it does not depend on included, instead of starting when its own dependencies finish.
// Fails: starts a task as soon as the last task it depends on finishes
// Checks the shape of the input and returns a map from id to task, or throws a TypeError.
const indexTasks = (tasks) => {
  if (!Array.isArray(tasks)) throw new TypeError('runTasks: tasks must be an array');
  const byId = new Map();
  for (const task of tasks) {
    const validTask =
      task !== null && typeof task === 'object' && typeof task.id === 'string' && task.id !== '' && typeof task.run === 'function';
    if (!validTask) throw new TypeError('runTasks: each task needs a non-empty string id and a run function');
    const validDeps = task.deps === undefined || (Array.isArray(task.deps) && task.deps.every((dep) => typeof dep === 'string'));
    if (!validDeps) throw new TypeError(`runTasks: the deps of ${task.id} must be an array of ids`);
    if (byId.has(task.id)) throw new TypeError(`runTasks: two tasks have the id ${task.id}`);
    byId.set(task.id, task);
  }
  return byId;
};

// Returns one cycle as a list of ids that starts and ends with the same task, or null when there is none.
const findCycle = (tasks, depsOf) => {
  const position = new Map(tasks.map((task, index) => [task.id, index]));
  const state = new Map(); // id -> 'open' while on the current path, 'done' once every path from it is checked
  const path = [];
  const visit = (id) => {
    state.set(id, 'open');
    path.push(id);
    for (const dep of depsOf.get(id)) {
      if (state.get(dep) === 'open') return path.slice(path.indexOf(dep));
      if (!state.has(dep)) {
        const cycle = visit(dep);
        if (cycle) return cycle;
      }
    }
    path.pop();
    state.set(id, 'done');
    return null;
  };
  for (const task of tasks) {
    const cycle = state.has(task.id) ? null : visit(task.id);
    if (!cycle) continue;
    // Name it from the task that comes first in the input.
    const first = cycle.reduce((best, id, index) => (position.get(id) < position.get(cycle[best]) ? index : best), 0);
    const named = [...cycle.slice(first), ...cycle.slice(0, first)];
    return [...named, named[0]];
  }
  return null;
};

export default async function runTasks(tasks) {
  const byId = indexTasks(tasks);
  // A dependency listed twice counts once.
  const depsOf = new Map(tasks.map((task) => [task.id, [...new Set(task.deps ?? [])]]));
  for (const task of tasks) {
    const unknown = depsOf.get(task.id).find((dep) => !byId.has(dep));
    if (unknown !== undefined) throw new TypeError(`runTasks: ${task.id} depends on unknown task ${unknown}`);
  }
  const cycle = findCycle(tasks, depsOf);
  if (cycle) throw new TypeError(`runTasks: dependency cycle ${cycle.join(' -> ')}`);

  // Level of each task: 0 with no dependencies, otherwise one more than its deepest dependency.
  const level = new Map();
  const levelOf = (id) => {
    if (!level.has(id)) level.set(id, Math.max(-1, ...depsOf.get(id).map(levelOf)) + 1);
    return level.get(id);
  };
  const levels = [];
  for (const task of tasks) (levels[levelOf(task.id)] ??= []).push(task);

  const started = [];
  const blocked = new Set();
  let failure = null;
  for (const tasksOfLevel of levels) {
    await Promise.all(
      tasksOfLevel.map(async (task) => {
        if (depsOf.get(task.id).some((dep) => blocked.has(dep))) {
          blocked.add(task.id);
          return;
        }
        started.push(task.id);
        try {
          await task.run();
        } catch (error) {
          blocked.add(task.id);
          if (!failure) failure = { error };
        }
      }),
    );
  }
  if (failure) throw failure.error;
  return started;
}
