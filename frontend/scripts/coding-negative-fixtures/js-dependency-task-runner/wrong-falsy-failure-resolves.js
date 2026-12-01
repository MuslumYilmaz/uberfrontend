// Wrong: remembers the first failure in a plain variable and tests it for truthiness (the review found this
// variant), so a task that rejects with undefined or throws null lets the run resolve.
// Fails: rejects with exactly the value a task failed with, undefined and null included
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
  const state = new Map();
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
    const first = cycle.reduce((best, id, index) => (position.get(id) < position.get(cycle[best]) ? index : best), 0);
    const named = [...cycle.slice(first), ...cycle.slice(0, first)];
    return [...named, named[0]];
  }
  return null;
};

export default async function runTasks(tasks) {
  const byId = indexTasks(tasks);
  const depsOf = new Map(tasks.map((task) => [task.id, [...new Set(task.deps ?? [])]]));
  for (const task of tasks) {
    const unknown = depsOf.get(task.id).find((dep) => !byId.has(dep));
    if (unknown !== undefined) throw new TypeError(`runTasks: ${task.id} depends on unknown task ${unknown}`);
  }
  const cycle = findCycle(tasks, depsOf);
  if (cycle) throw new TypeError(`runTasks: dependency cycle ${cycle.join(' -> ')}`);

  const waitingOn = new Map(tasks.map((task) => [task.id, depsOf.get(task.id).length]));
  const dependents = new Map(tasks.map((task) => [task.id, []]));
  for (const task of tasks) for (const dep of depsOf.get(task.id)) dependents.get(dep).push(task);

  return new Promise((resolve, reject) => {
    const started = [];
    let running = 0;
    let firstError; // Bug: "no failure yet" is tested by truthiness of the error itself.

    const settleIfIdle = () => {
      if (running > 0) return;
      if (firstError) reject(firstError);
      else resolve(started);
    };

    const start = (task) => {
      started.push(task.id);
      running += 1;
      let result;
      try {
        result = Promise.resolve(task.run());
      } catch (error) {
        result = Promise.reject(error);
      }
      result.then(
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
          if (!firstError) firstError = error;
          settleIfIdle();
        },
      );
    };

    for (const task of tasks) if (waitingOn.get(task.id) === 0) start(task);
    settleIfIdle();
  });
}