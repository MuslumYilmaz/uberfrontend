// Right: no counters. Every task gets a deferred promise up front, and each task waits on Promise.all of its
// dependencies' promises, set up in input order so ties keep input order. A failed task rejects its promise, which
// blocks everything after it; the cycle check is an iterative depth-first walk with an explicit stack.
function findCycle(tasks) {
  const depsOf = new Map(tasks.map((task) => [task.id, task.deps ?? []]));
  const order = new Map(tasks.map((task, index) => [task.id, index]));
  const mark = new Map(); // 1 while on the path, 2 once finished
  for (const root of tasks) {
    if (mark.has(root.id)) continue;
    mark.set(root.id, 1);
    const stack = [[root.id, 0]];
    while (stack.length > 0) {
      const frame = stack[stack.length - 1];
      const [id, next] = frame;
      const deps = depsOf.get(id);
      if (next === deps.length) {
        mark.set(id, 2);
        stack.pop();
        continue;
      }
      frame[1] = next + 1;
      const dep = deps[next];
      if (mark.get(dep) === 1) {
        const path = stack.map(([pathId]) => pathId);
        const cycle = path.slice(path.indexOf(dep));
        let from = 0;
        cycle.forEach((cycleId, index) => {
          if (order.get(cycleId) < order.get(cycle[from])) from = index;
        });
        const turned = [...cycle.slice(from), ...cycle.slice(0, from)];
        return [...turned, turned[0]];
      }
      if (!mark.has(dep)) {
        mark.set(dep, 1);
        stack.push([dep, 0]);
      }
    }
  }
  return null;
}

export default async function runTasks(tasks) {
  if (!Array.isArray(tasks)) throw new TypeError('tasks must be an array');
  const ids = new Set();
  for (const task of tasks) {
    if (!task || typeof task !== 'object' || typeof task.id !== 'string' || task.id === '' || typeof task.run !== 'function') {
      throw new TypeError('every task needs an id and a run function');
    }
    if (task.deps !== undefined && !(Array.isArray(task.deps) && task.deps.every((dep) => typeof dep === 'string'))) {
      throw new TypeError(`deps of ${task.id} must be an array of strings`);
    }
    if (ids.has(task.id)) throw new TypeError(`duplicate task id ${task.id}`);
    ids.add(task.id);
  }
  for (const task of tasks) {
    for (const dep of task.deps ?? []) if (!ids.has(dep)) throw new TypeError(`${task.id} needs ${dep}, which is not a task`);
  }
  const cycle = findCycle(tasks);
  if (cycle) throw new TypeError(`Cycle: ${cycle.join(' -> ')}`);

  const done = new Map();
  for (const task of tasks) {
    const entry = {};
    entry.promise = new Promise((resolve, reject) => Object.assign(entry, { resolve, reject }));
    entry.promise.catch(() => {}); // a failure is reported once, by the run itself
    done.set(task.id, entry);
  }
  const started = [];
  let failed = false;
  let firstError;
  const outcomes = tasks.map((task) =>
    Promise.all((task.deps ?? []).map((dep) => done.get(dep).promise)).then(
      () => {
        started.push(task.id);
        return new Promise((resolve) => resolve(task.run())).then(
          (value) => done.get(task.id).resolve(value),
          (error) => {
            if (!failed) {
              failed = true;
              firstError = error;
            }
            done.get(task.id).reject(error);
          },
        );
      },
      (error) => done.get(task.id).reject(error),
    ),
  );
  await Promise.all(outcomes);
  if (failed) throw firstError;
  return started;
}
