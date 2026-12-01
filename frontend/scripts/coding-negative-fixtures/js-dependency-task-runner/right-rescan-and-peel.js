// Right: no per-task counters and no recursion. Before starting, Kahn's algorithm peels off every task whose
// dependencies are all peeled; whatever is left is on a cycle or behind one, and following dependencies among the
// leftovers finds a cycle. The run rescans the tasks in input order after every finish and starts each one whose
// dependencies have all finished.
export default async function runTasks(tasks) {
  if (!Array.isArray(tasks)) throw new TypeError('runTasks expects an array');
  const byId = new Map();
  tasks.forEach((task) => {
    const ok = task && typeof task === 'object' && typeof task.id === 'string' && task.id.length > 0 && typeof task.run === 'function';
    if (!ok) throw new TypeError('malformed task');
    if (task.deps !== undefined && (!Array.isArray(task.deps) || task.deps.some((dep) => typeof dep !== 'string'))) {
      throw new TypeError(`malformed deps on ${task.id}`);
    }
    if (byId.has(task.id)) throw new TypeError(`id ${task.id} is used twice`);
    byId.set(task.id, task);
  });
  const depsOf = (task) => task.deps ?? [];
  tasks.forEach((task) => {
    const missing = depsOf(task).find((dep) => !byId.has(dep));
    if (missing !== undefined) throw new TypeError(`unknown dependency ${missing}`);
  });

  const left = new Set(byId.keys());
  for (let peeled = true; peeled; ) {
    peeled = false;
    for (const task of tasks) {
      if (left.has(task.id) && depsOf(task).every((dep) => !left.has(dep))) {
        left.delete(task.id);
        peeled = true;
      }
    }
  }
  if (left.size > 0) {
    // Every task left has a dependency that is left too, so the walk has to come back to a task it has seen.
    const seen = [];
    let current = tasks.find((task) => left.has(task.id)).id;
    while (!seen.includes(current)) {
      seen.push(current);
      current = depsOf(byId.get(current)).find((dep) => left.has(dep));
    }
    const cycle = seen.slice(seen.indexOf(current));
    const position = (id) => tasks.indexOf(byId.get(id));
    const from = cycle.indexOf(cycle.reduce((best, id) => (position(id) < position(best) ? id : best)));
    const named = cycle.slice(from).concat(cycle.slice(0, from), cycle[from]);
    throw new TypeError(`cycle found: ${named.join(' -> ')}`);
  }

  return new Promise((resolve, reject) => {
    const status = new Map(); // id -> 'running' | 'done' | 'failed'
    const started = [];
    let failure = null;
    const pump = () => {
      for (const task of tasks) {
        if (!status.has(task.id) && depsOf(task).every((dep) => status.get(dep) === 'done')) launch(task);
      }
      if (![...status.values()].includes('running')) {
        if (failure) reject(failure.error);
        else resolve(started);
      }
    };
    const launch = (task) => {
      status.set(task.id, 'running');
      started.push(task.id);
      new Promise((resolveRun) => resolveRun(task.run())).then(
        () => {
          status.set(task.id, 'done');
          pump();
        },
        (error) => {
          status.set(task.id, 'failed');
          failure ??= { error };
          pump();
        },
      );
    };
    pump();
  });
}
