// Wrong: takes the helper who got a job last when the number of open jobs is equal.
// Fails: chooses between helpers with equally many jobs
// Fails: refuses a name or an id that is taken
// Fails: keeps two desks apart
// Fails: counts only jobs that are not finished
// Fails: looks at the time when a job was given out, and not when it was finished
// Fails: remembers a job from the line as a last job too
// Fails: gives the open jobs of a helper who goes home to others
// Fails: keeps the limits right after somebody has gone home
// Fails: remembers the order of the jobs that one call has given out
// Fails: treats a helper who comes back as a new one
// Fails: plays a day on which helpers come and go
// Fails: plays a busy day with a long line
class RepairDesk {
  constructor() {
    this.helpers = []; // in the order of their arrival
    this.line = []; // the waiting jobs, sorted
    this.ids = [];
    this.turn = 0;
  }

  arrive(name, skills, limit) {
    if (this.findHelper(name)) {
      throw new Error('This name is taken.');
    }
    const helper = { name, skills: [...skills], limit, jobs: [], count: 0, lastTurn: 0 };
    this.helpers.push(helper);
    return this.handOut();
  }

  bring(job) {
    if (this.ids.includes(job.id)) {
      throw new Error('This id is taken.');
    }
    this.ids.push(job.id);
    this.addToLine({ ...job });
    return this.handOut();
  }

  finish(id) {
    const helper = this.helpers.find(({ jobs }) => jobs.some((job) => job.id === id));
    if (!helper) {
      throw new Error('Nobody has this job.');
    }
    const index = helper.jobs.findIndex((job) => job.id === id);
    helper.jobs.splice(index, 1);
    helper.count -= 1;
    return this.handOut();
  }

  goHome(name) {
    const helper = this.findHelper(name);
    if (!helper) {
      throw new Error('Nobody at the desk has this name.');
    }
    this.helpers = this.helpers.filter((other) => other !== helper);
    for (const job of helper.jobs) {
      this.addToLine(job);
    }
    return this.handOut();
  }

  waiting() {
    return this.line.map((job) => ({ ...job }));
  }

  jobsOf(name) {
    const helper = this.findHelper(name);
    if (!helper) {
      throw new Error('Nobody at the desk has this name.');
    }
    return helper.jobs.map((job) => ({ ...job }));
  }

  findHelper(name) {
    return this.helpers.find((helper) => helper.name === name);
  }

  addToLine(job) {
    this.line.push(job);
    this.line.sort((a, b) => b.urgency - a.urgency || this.ids.indexOf(a.id) - this.ids.indexOf(b.id));
  }

  chooseHelper(job) {
    const free = this.helpers.filter((helper) => helper.skills.includes(job.skill) && helper.count < helper.limit);
    free.sort((a, b) => a.count - b.count || b.lastTurn - a.lastTurn);
    return free[0];
  }

  handOut() {
    const result = [];
    for (const job of [...this.line]) {
      const helper = this.chooseHelper(job);
      if (!helper) {
        continue;
      }
      this.line.splice(this.line.indexOf(job), 1);
      this.turn += 1;
      helper.lastTurn = this.turn;
      helper.jobs.push(job);
      helper.count += 1;
      result.push({ job: job.id, helper: helper.name });
    }
    return result;
  }
}

export default RepairDesk;
