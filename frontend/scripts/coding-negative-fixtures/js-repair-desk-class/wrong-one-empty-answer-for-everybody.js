// Wrong: bring, finish and goHome return the same empty list again and again, so a caller can change it for everybody.
// Fails: keeps working when the caller changes an answer

class RepairDesk {
  #helpers = new Map();
  #jobs = new Map();
  #usedIds = new Set();
  #givenCount = 0;
  #nothing = [];

  arrive(name, skills, limit) {
    if (this.#helpers.has(name)) throw new Error('taken');
    this.#helpers.set(name, { name, skills: [...skills], limit, lastGiven: 0 });
    return this.#giveOut();
  }

  bring({ id, skill, urgency }) {
    if (this.#usedIds.has(id)) throw new Error('used');
    this.#usedIds.add(id);
    this.#jobs.set(id, { id, skill, urgency, helper: null, given: 0 });
    return this.#shared(this.#giveOut());
  }

  finish(id) {
    const job = this.#jobs.get(id);
    if (!job || job.helper === null) throw new Error('not open');
    this.#jobs.delete(id);
    return this.#shared(this.#giveOut());
  }

  goHome(name) {
    for (const job of this.#openJobs(name)) job.helper = null;
    this.#helpers.delete(name);
    return this.#shared(this.#giveOut());
  }

  waiting() {
    return this.#line().map(copyOf);
  }

  jobsOf(name) {
    return this.#openJobs(name).map(copyOf);
  }

  #shared(handOuts) {
    return handOuts.length > 0 ? handOuts : this.#nothing;
  }

  #giveOut() {
    const handOuts = [];
    for (const job of this.#line()) {
      const [helper] = [...this.#helpers.values()]
        .filter((h) => h.skills.includes(job.skill) && this.#openJobs(h.name).length < h.limit)
        .sort((a, b) => this.#openJobs(a.name).length - this.#openJobs(b.name).length || a.lastGiven - b.lastGiven);
      if (!helper) continue;
      this.#givenCount += 1;
      job.helper = helper.name;
      job.given = this.#givenCount;
      helper.lastGiven = this.#givenCount;
      handOuts.push({ job: job.id, helper: helper.name });
    }
    return handOuts;
  }

  #line() {
    return [...this.#jobs.values()].filter((j) => j.helper === null).sort((a, b) => b.urgency - a.urgency);
  }

  #openJobs(name) {
    if (!this.#helpers.has(name)) throw new Error('unknown');
    return [...this.#jobs.values()].filter((j) => j.helper === name).sort((a, b) => a.given - b.given);
  }
}

const copyOf = ({ id, skill, urgency }) => ({ id, skill, urgency });

export default RepairDesk;
