// Wrong: between helpers with equally many open jobs, it looks at the time when a guest brought the last job, and not at the time when the helper got it.
// Fails: remembers a job from the line as a last job too
// Fails: gives the open jobs of a helper who goes home to others
// Fails: plays a day on which helpers come and go
// Fails: plays a busy day with a long line

class RepairDesk {
  #helpers = new Map();
  #jobs = new Map();
  #usedIds = new Set();
  #givenCount = 0;

  arrive(name, skills, limit) {
    if (this.#helpers.has(name)) throw new Error('already here');
    this.#helpers.set(name, { name, skills: [...skills], limit, lastNumber: 0 });
    return this.#giveOut();
  }

  bring({ id, skill, urgency }) {
    if (this.#usedIds.has(id)) throw new Error('id used');
    this.#usedIds.add(id);
    this.#jobs.set(id, { id, skill, urgency, helper: null, given: 0, number: this.#usedIds.size });
    return this.#giveOut();
  }

  finish(id) {
    const job = this.#jobs.get(id);
    if (!job || job.helper === null) throw new Error('not open');
    this.#jobs.delete(id);
    return this.#giveOut();
  }

  goHome(name) {
    for (const job of this.#openJobs(name)) job.helper = null;
    this.#helpers.delete(name);
    return this.#giveOut();
  }

  waiting() {
    return this.#line().map(copyOf);
  }

  jobsOf(name) {
    return this.#openJobs(name).map(copyOf);
  }

  #giveOut() {
    const handOuts = [];
    for (const job of this.#line()) {
      const [helper] = [...this.#helpers.values()]
        .filter((h) => h.skills.includes(job.skill) && this.#openJobs(h.name).length < h.limit)
        .sort((a, b) => this.#openJobs(a.name).length - this.#openJobs(b.name).length || a.lastNumber - b.lastNumber);
      if (helper) {
        this.#givenCount += 1;
        job.helper = helper.name;
        job.given = this.#givenCount;
        helper.lastNumber = job.number;
        handOuts.push({ job: job.id, helper: helper.name });
      }
    }
    return handOuts;
  }

  #line() {
    return [...this.#jobs.values()].filter((j) => j.helper === null).sort((a, b) => b.urgency - a.urgency);
  }

  #openJobs(name) {
    if (!this.#helpers.has(name)) throw new Error('not here');
    return [...this.#jobs.values()].filter((j) => j.helper === name).sort((a, b) => a.given - b.given);
  }
}

const copyOf = ({ id, skill, urgency }) => ({ id, skill, urgency });

export default RepairDesk;
