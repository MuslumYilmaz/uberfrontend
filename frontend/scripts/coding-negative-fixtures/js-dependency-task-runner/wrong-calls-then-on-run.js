// Wrong: calls task.run().then(...) directly, which breaks on a run that returns a plain value and lets a throw
// from run escape before any task has a chance to finish.
// Fails: counts a dependency listed twice once, and runs a task that leaves deps out
// Fails: a task finishes when the promise its run returns settles, or at once for a plain value
// Fails: rejects with the error of the first task that failed, a throw inside run included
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

  // For each task, how many of its dependencies have not finished, and which tasks wait for it, in input order.
  const waitingOn = new Map(tasks.map((task) => [task.id, depsOf.get(task.id).length]));
  const dependents = new Map(tasks.map((task) => [task.id, []]));
  for (const task of tasks) for (const dep of depsOf.get(task.id)) dependents.get(dep).push(task);

  return new Promise((resolve, reject) => {
    const started = [];
    let running = 0;
    let failure = null;

    // Settle only when nothing is running: with the start order, or with the first failure.
    const settleIfIdle = () => {
      if (running > 0) return;
      if (failure) reject(failure.error);
      else resolve(started);
    };

    const start = (task) => {
      started.push(task.id);
      running += 1;
      task.run().then(
        () => {
          running -= 1;
          for (const next of dependents.get(task.id)) {
            const left = waitingOn.get(next.id) - 1;
            waitingOn.set(next.id, left);
            if (left === 0) start(next);
          }
          settleIfIdle();
        },
        (error) => {
          running -= 1;
          // The tasks that depend on this one never reach 0 and never start.
          if (!failure) failure = { error };
          settleIfIdle();
        },
      );
    };

    for (const task of tasks) if (waitingOn.get(task.id) === 0) start(task);
    settleIfIdle();
  });
}
