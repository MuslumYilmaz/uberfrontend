// Wrong: keeps the open jobs of a helper in a plain object, which sorts ids that look like numbers.
// Fails: gives waiting jobs to a helper who arrives
class RepairDesk {
  #helpers = new Map(); // name -> { name, skills, limit, lastGiven, open }, where open holds the jobs by id
  #lines = new Map(); // skill -> the waiting jobs that need it, the next one first
  #helperOf = new Map(); // id of an open job -> the helper who has it
  #usedIds = new Set();
  #givenCount = 0;

  arrive(name, skills, limit) {
    if (this.#helpers.has(name)) {
      throw new Error(`${name} is already at the desk.`);
    }
    const helper = { name, skills: [...skills], limit, lastGiven: 0, open: {} };
    this.#helpers.set(name, helper);
    return this.#findJobsFor(helper);
  }

  bring({ id, skill, urgency }) {
    if (this.#usedIds.has(id)) {
      throw new Error(`There was already a job with the id ${id}.`);
    }
    this.#usedIds.add(id);
    return this.#findHelpersFor([{ id, skill, urgency, number: this.#usedIds.size }]);
  }

  finish(id) {
    const helper = this.#helperOf.get(id);
    if (!helper) {
      throw new Error(`Nobody is working on a job with the id ${id}.`);
    }
    this.#helperOf.delete(id);
    delete helper.open[id];
    return this.#findJobsFor(helper);
  }

  goHome(name) {
    const { open } = this.#helperCalled(name);
    this.#helpers.delete(name);
    for (const id of Object.keys(open)) {
      this.#helperOf.delete(id);
    }
    return this.#findHelpersFor(Object.values(open).sort(byPlaceInLine));
  }

  waiting() {
    return [...this.#lines.values()].flat().sort(byPlaceInLine).map(copyOf);
  }

  jobsOf(name) {
    return Object.values(this.#helperCalled(name).open).map(copyOf);
  }

  #helperCalled(name) {
    const helper = this.#helpers.get(name);
    if (!helper) {
      throw new Error(`${name} is not at the desk.`);
    }
    return helper;
  }

  // For one helper with room: takes the next job from the lines of this helper's skills.
  #findJobsFor(helper) {
    const handOuts = [];
    while (Object.keys(helper.open).length < helper.limit) {
      const firstJobs = helper.skills.flatMap((skill) => this.#lines.get(skill)?.slice(0, 1) ?? []);
      if (firstJobs.length === 0) {
        break;
      }
      const [next] = firstJobs.sort(byPlaceInLine);
      this.#lines.get(next.skill).shift();
      handOuts.push(this.#give(next, helper));
    }
    return handOuts;
  }

  // For jobs that nobody has: gives each one to a free helper, or puts it into its line.
  #findHelpersFor(jobs) {
    const handOuts = [];
    for (const job of jobs) {
      const [helper] = [...this.#helpers.values()]
        .filter(({ skills, limit, open }) => skills.includes(job.skill) && Object.keys(open).length < limit)
        .sort((a, b) => Object.keys(a.open).length - Object.keys(b.open).length || a.lastGiven - b.lastGiven);
      if (helper) {
        handOuts.push(this.#give(job, helper));
      } else {
        this.#wait(job);
      }
    }
    return handOuts;
  }

  #give(job, helper) {
    this.#givenCount += 1;
    helper.lastGiven = this.#givenCount;
    helper.open[job.id] = job;
    this.#helperOf.set(job.id, helper);
    return { job: job.id, helper: helper.name };
  }

  #wait(job) {
    const line = this.#lines.get(job.skill) ?? [];
    this.#lines.set(job.skill, line);
    let place = line.length;
    while (place > 0 && byPlaceInLine(job, line[place - 1]) < 0) {
      place -= 1;
    }
    line.splice(place, 0, job);
  }
}

// Compares two jobs: the more urgent one stands in front, and then the one that a guest brought first.
const byPlaceInLine = (a, b) => b.urgency - a.urgency || a.number - b.number;

// A new object with the three properties that a guest gave.
const copyOf = ({ id, skill, urgency }) => ({ id, skill, urgency });

export default RepairDesk;
