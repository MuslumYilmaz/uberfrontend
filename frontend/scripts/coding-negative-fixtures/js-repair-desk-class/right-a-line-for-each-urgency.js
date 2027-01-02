// Right: one line for each urgency, and the helpers stand in a queue.
// The helpers stand in a queue: whoever gets a job goes to its end. Whoever arrives stands behind the others without a job.
function RepairDesk() {
  const levels = Array.from({ length: 11 }, () => []); // levels[4]: the waiting jobs with an urgency of 4
  const brought = []; // all ids of the day
  let queue = [];

  const copy = (job) => ({ id: job.id, skill: job.skill, urgency: job.urgency });
  const refuse = (reason) => {
    throw new Error(reason);
  };
  const helperCalled = (name) => queue.find((helper) => helper.name === name) || refuse('Unknown name');

  const putInLine = (job) => {
    const level = levels[job.urgency];
    const place = level.findIndex((other) => brought.indexOf(other.id) > brought.indexOf(job.id));
    level.splice(place === -1 ? level.length : place, 0, job);
  };

  const giveOut = () => {
    const result = [];
    for (let urgency = 10; urgency >= 0; urgency -= 1) {
      levels[urgency] = levels[urgency].filter((job) => {
        let chosen;
        for (const helper of queue) {
          const isFree = helper.skills.has(job.skill) && helper.jobs.length < helper.limit;
          if (isFree && (!chosen || helper.jobs.length < chosen.jobs.length)) chosen = helper;
        }
        if (!chosen) return true;
        chosen.jobs.push(job);
        chosen.isNew = false;
        queue = [...queue.filter((helper) => helper !== chosen), chosen];
        result.push({ job: job.id, helper: chosen.name });
        return false;
      });
    }
    return result;
  };

  this.arrive = (name, skills, limit) => {
    if (queue.some((helper) => helper.name === name)) refuse('This name is taken');
    const helper = { name, skills: new Set(skills), limit, jobs: [], isNew: true };
    const place = queue.findIndex(({ isNew }) => !isNew);
    queue.splice(place === -1 ? queue.length : place, 0, helper);
    return giveOut();
  };
  this.bring = (job) => {
    if (brought.includes(job.id)) refuse('This id is taken');
    brought.push(job.id);
    putInLine(copy(job));
    return giveOut();
  };
  this.finish = (id) => {
    const helper = queue.find(({ jobs }) => jobs.some((job) => job.id === id)) || refuse('This job is not open');
    helper.jobs = helper.jobs.filter((job) => job.id !== id);
    return giveOut();
  };
  this.goHome = (name) => {
    const { jobs } = helperCalled(name);
    queue = queue.filter((helper) => helper.name !== name);
    jobs.forEach(putInLine);
    return giveOut();
  };
  this.waiting = () => levels.toReversed().flat().map(copy);
  this.jobsOf = (name) => helperCalled(name).jobs.map(copy);
}

export default RepairDesk;
