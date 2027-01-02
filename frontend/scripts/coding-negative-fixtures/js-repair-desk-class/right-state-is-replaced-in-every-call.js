// Right: no object is ever changed, and every call makes a new state.
const start = { helpers: [], line: [], ids: [], clock: 0 };

// Every function gets a state and returns a new one. No object is ever changed.
const inLine = (a, b) => b.urgency - a.urgency || a.number - b.number;
const without = (list, entry) => list.filter((other) => other !== entry);

function settle(state, handOuts = []) {
  const candidates = [...state.line].sort(inLine);
  for (const job of candidates) {
    const free = state.helpers.filter(({ skills, open, limit }) => skills.includes(job.skill) && open.length < limit);
    if (free.length > 0) {
      const helper = free.reduce((best, other) =>
        other.open.length < best.open.length || (other.open.length === best.open.length && other.last < best.last) ? other : best,
      );
      const clock = state.clock + 1;
      const busier = { ...helper, open: [...helper.open, job], last: clock };
      const helpers = state.helpers.map((other) => (other === helper ? busier : other));
      const next = { ...state, clock, helpers, line: without(state.line, job) };
      return settle(next, [...handOuts, { job: job.id, helper: helper.name }]);
    }
  }
  return [state, handOuts];
}

export default class RepairDesk {
  #state = start;

  #change(change) {
    const [state, handOuts] = settle({ ...this.#state, ...change });
    this.#state = state;
    return handOuts;
  }

  #find(test) {
    const helper = this.#state.helpers.find(test);
    if (!helper) throw new RangeError('No helper fits this call.');
    return helper;
  }

  arrive(name, skills, limit) {
    const { helpers } = this.#state;
    if (helpers.some((helper) => helper.name === name)) throw new RangeError(`Taken: ${name}`);
    return this.#change({ helpers: [...helpers, { name, skills: Array.from(skills), limit, open: [], last: 0 }] });
  }

  bring(job) {
    const { ids, line } = this.#state;
    if (ids.includes(job.id)) throw new RangeError(`Taken: ${job.id}`);
    return this.#change({ ids: [...ids, job.id], line: [...line, { ...job, number: ids.length }] });
  }

  finish(id) {
    const helper = this.#find(({ open }) => open.some((job) => job.id === id));
    const rested = { ...helper, open: helper.open.filter((job) => job.id !== id) };
    return this.#change({ helpers: this.#state.helpers.map((other) => (other === helper ? rested : other)) });
  }

  goHome(name) {
    const helper = this.#find((other) => other.name === name);
    return this.#change({ helpers: without(this.#state.helpers, helper), line: [...this.#state.line, ...helper.open] });
  }

  waiting() {
    return [...this.#state.line].sort(inLine).map(({ number, ...job }) => job);
  }

  jobsOf(name) {
    return this.#find((helper) => helper.name === name).open.map(({ number, ...job }) => job);
  }
}
