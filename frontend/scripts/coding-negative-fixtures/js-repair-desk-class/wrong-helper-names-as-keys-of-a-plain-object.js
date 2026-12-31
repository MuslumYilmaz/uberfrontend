// Wrong: keeps the helpers in a plain object, so a helper with the name constructor is refused.
// Fails: refuses a name or an id that is taken

class RepairDesk {
  #helpers = {};
  #jobs = new Map();
  #usedIds = new Set();
  #givenCount = 0;

  arrive(name, skills, limit) {
    if (this.#helpers[name]) throw new Error('already here');
    this.#helpers[name] = { name, skills: [...skills], limit, lastGiven: 0 };
    return this.#giveOut();
  }

  bring({ id, skill, urgency }) {
    if (this.#usedIds.has(id)) throw new Error('id used');
    this.#usedIds.add(id);
    this.#jobs.set(id, { id, skill, urgency, helper: null, given: 0 });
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
    delete this.#helpers[name];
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
      const [helper] = Object.values(this.#helpers)
        .filter((h) => h.skills.includes(job.skill) && this.#openJobs(h.name).length < h.limit)
        .sort((a, b) => this.#openJobs(a.name).length - this.#openJobs(b.name).length || a.lastGiven - b.lastGiven);
      if (helper) {
        this.#givenCount += 1;
        job.helper = helper.name;
        job.given = this.#givenCount;
        helper.lastGiven = this.#givenCount;
        handOuts.push({ job: job.id, helper: helper.name });
      }
    }
    return handOuts;
  }

  #line() {
    return [...this.#jobs.values()].filter((j) => j.helper === null).sort((a, b) => b.urgency - a.urgency);
  }

  #openJobs(name) {
    if (!this.#helpers[name]) throw new Error('not here');
    return [...this.#jobs.values()].filter((j) => j.helper === name).sort((a, b) => a.given - b.given);
  }
}

const copyOf = ({ id, skill, urgency }) => ({ id, skill, urgency });

export default RepairDesk;
