// Wrong: joins the skills to one text, so a helper for driftwood gets jobs for wood.
// Fails: lets a job wait when nobody at the desk can repair it

class RepairDesk {
  #helpers = new Map();
  #jobs = [];
  #seen = new Set();
  #count = 0;

  arrive(name, skills, limit) {
    if (this.#helpers.has(name)) throw new Error('This name is taken.');
    this.#helpers.set(name, { name, skills: skills.join(' '), limit, open: [], last: 0 });
    return this.#dispatch();
  }

  bring({ id, skill, urgency }) {
    if (this.#seen.has(id)) throw new Error('This id is taken.');
    this.#seen.add(id);
    this.#jobs.push({ id, skill, urgency, holder: null });
    return this.#dispatch();
  }

  finish(id) {
    const job = this.#jobs.find((other) => other.id === id);
    if (!job || !job.holder) throw new Error('This job is not open.');
    job.holder.open.splice(job.holder.open.indexOf(job), 1);
    this.#jobs.splice(this.#jobs.indexOf(job), 1);
    return this.#dispatch();
  }

  goHome(name) {
    const helper = this.#find(name);
    this.#helpers.delete(name);
    for (const job of helper.open) job.holder = null;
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
    return this.#jobs.filter((job) => !job.holder).sort((a, b) => b.urgency - a.urgency);
  }

  #dispatch() {
    const handOuts = [];
    for (const job of this.#line()) {
      const [helper] = [...this.#helpers.values()]
        .filter(({ skills, limit, open }) => skills.includes(job.skill) && open.length < limit)
        .sort((a, b) => a.open.length - b.open.length || a.last - b.last);
      if (!helper) continue;
      job.holder = helper;
      helper.open.push(job);
      helper.last = ++this.#count;
      handOuts.push({ job: job.id, helper: helper.name });
    }
    return handOuts;
  }
}

export default RepairDesk;
