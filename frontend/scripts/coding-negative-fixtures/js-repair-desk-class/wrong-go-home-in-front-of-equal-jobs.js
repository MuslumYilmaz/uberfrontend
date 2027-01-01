// Wrong: puts the jobs of a helper who leaves in front of older jobs with the same urgency.
// Fails: puts a job back at its old place in line
// Fails: plays a day on which helpers come and go
// Fails: loses no job on 12 days with random calls

class RepairDesk {
  #helpers = new Map();
  #buckets = Array.from({ length: 11 }, () => []); // one line for each urgency
  #seen = new Set();
  #count = 0;

  arrive(name, skills, limit) {
    if (this.#helpers.has(name)) throw new Error('This name is taken.');
    this.#helpers.set(name, { name, skills: [...skills], limit, open: [], last: 0 });
    return this.#dispatch();
  }

  bring({ id, skill, urgency }) {
    if (this.#seen.has(id)) throw new Error('This id is taken.');
    this.#seen.add(id);
    this.#buckets[urgency].push({ id, skill, urgency, number: this.#seen.size });
    return this.#dispatch();
  }

  finish(id) {
    const helper = [...this.#helpers.values()].find(({ open }) => open.some((job) => job.id === id));
    if (!helper) throw new Error('This job is not open.');
    helper.open = helper.open.filter((job) => job.id !== id);
    return this.#dispatch();
  }

  goHome(name) {
    const helper = this.#find(name);
    this.#helpers.delete(name);
    for (const job of [...helper.open].sort((a, b) => b.number - a.number)) {
      this.#buckets[job.urgency].unshift(job);
    }
    return this.#dispatch();
  }

  waiting() {
    return this.#line().map(({ id, skill, urgency }) => ({ id, skill, urgency }));
  }

  jobsOf(name) {
    return this.#find(name).open.map(({ id, skill, urgency }) => ({ id, skill, urgency }));
  }

  #find(name) {
    const helper = this.#helpers.get(name);
    if (!helper) throw new Error('Nobody has this name.');
    return helper;
  }

  #line() {
    return [...this.#buckets].reverse().flat();
  }

  #dispatch() {
    const handOuts = [];
    for (const job of this.#line()) {
      const [helper] = [...this.#helpers.values()]
        .filter(({ skills, limit, open }) => skills.includes(job.skill) && open.length < limit)
        .sort((a, b) => a.open.length - b.open.length || a.last - b.last);
      if (!helper) continue;
      const bucket = this.#buckets[job.urgency];
      bucket.splice(bucket.indexOf(job), 1);
      helper.open.push(job);
      helper.last = ++this.#count;
      handOuts.push({ job: job.id, helper: helper.name });
    }
    return handOuts;
  }
}

export default RepairDesk;
