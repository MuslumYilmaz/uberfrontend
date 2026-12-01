// Wrong: never runs more than three tasks at once (the review found this variant), although tasks that do not
// depend on each other run side by side with no limit.
// Fails: runs any number of tasks side by side: five that depend on nothing, and four freed by one finish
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

const LIMIT = 3;

export default async function runTasks(tasks) {
  const byId = indexTasks(tasks);
  const depsOf = new Map(tasks.map((task) => [task.id, [...new Set(task.deps ?? [])]]));
  for (const task of tasks) {
    const unknown = depsOf.get(task.id).find((dep) => !byId.has(dep));
    if (unknown !== undefined) throw new TypeError(`runTasks: ${task.id} depends on unknown task ${unknown}`);
  }
  const cycle = findCycle(tasks, depsOf);
  if (cycle) throw new TypeError(`runTasks: dependency cycle ${cycle.join(' -> ')}`);

  return new Promise((resolve, reject) => {
    const started = [];
    const begun = new Set();
    const finished = new Set();
    let running = 0;
    let failure = null;

    const settleIfIdle = () => {
      if (running > 0) return;
      if (failure) reject(failure.error);
      else resolve(started);
    };

    const start = (task) => {
      begun.add(task.id);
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
          finished.add(task.id);
          pump();
          settleIfIdle();
        },
        (error) => {
          running -= 1;
          if (!failure) failure = { error };
          pump();
          settleIfIdle();
        },
      );
    };

    // Start every ready task in input order, but never more than LIMIT at once.
    const pump = () => {
      for (const task of tasks) {
        if (running >= LIMIT) break;
        if (begun.has(task.id)) continue;
        if (depsOf.get(task.id).every((dep) => finished.has(dep))) start(task);
      }
    };

    pump();
    settleIfIdle();
  });
}