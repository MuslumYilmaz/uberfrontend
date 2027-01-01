// Wrong: keeps the jobs in a plain object, which sorts ids that look like numbers.
// Fails: sorts the line by urgency, and then by the order in which guests came
// Fails: gives waiting jobs to a helper who arrives
class RepairDesk {
  #helpers = new Map(); // name -> { name, skills, limit, lastGiven }, in the order of their arrival
  #jobs = {};
  #usedIds = new Set();
  #givenCount = 0;

  arrive(name, skills, limit) {
    if (this.#helpers.has(name)) {
      throw new Error(`${name} is already at the desk.`);
    }
    this.#helpers.set(name, { name, skills: [...skills], limit, lastGiven: 0 });
    return this.#giveOut();
  }

  bring({ id, skill, urgency }) {
    if (this.#usedIds.has(id)) {
      throw new Error(`There was already a job with the id ${id}.`);
    }
    this.#usedIds.add(id);
    this.#jobs[id] = { id, skill, urgency, helper: null, given: 0 };
    return this.#giveOut();
  }

  finish(id) {
    const job = this.#jobs[id];
    if (!job || job.helper === null) {
      throw new Error(`Nobody is working on a job with the id ${id}.`);
    }
    delete this.#jobs[id];
    return this.#giveOut();
  }

  goHome(name) {
    for (const job of this.#openJobs(name)) {
      job.helper = null;
    }
    this.#helpers.delete(name);
    return this.#giveOut();
  }

  waiting() {
    return this.#line().map(copyOf);
  }

  jobsOf(name) {
    return this.#openJobs(name).map(copyOf);
  }

  // Goes through the line once and gives out every job for which a helper is free.
  #giveOut() {
    const handOuts = [];
    for (const job of this.#line()) {
      const helper = this.#helperFor(job.skill);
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

  #helperFor(skill) {
    let best = null;
    let fewest = Infinity;
    for (const helper of this.#helpers.values()) {
      if (!helper.skills.includes(skill)) {
        continue;
      }
      const open = this.#openJobs(helper.name).length;
      const isBetter = open < fewest || (open === fewest && helper.lastGiven < best.lastGiven);
      if (open < helper.limit && isBetter) {
        best = helper;
        fewest = open;
      }
    }
    return best;
  }

  #line() {
    // sort keeps the order of equal entries, so the job that was brought first stays in front.
    return Object.values(this.#jobs).filter(({ helper }) => helper === null).sort((a, b) => b.urgency - a.urgency);
  }

  #openJobs(name) {
    if (!this.#helpers.has(name)) {
      throw new Error(`${name} is not at the desk.`);
    }
    return Object.values(this.#jobs).filter(({ helper }) => helper === name).sort((a, b) => a.given - b.given);
  }
}

// A new object with the three properties that a guest gave.
const copyOf = ({ id, skill, urgency }) => ({ id, skill, urgency });

export default RepairDesk;
