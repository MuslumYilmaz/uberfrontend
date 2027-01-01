// Right: add only collects, and a promise callback makes the groups
function createWaveRadio({ size, wait, send, onLost }) {
  const inbox = []; // entries and the callers of flush, in the order in which they came
  let isPlanned = false;
  let isOver = false;
  let group = [];
  let timer;
  let chain = Promise.resolve();

  const deliver = async (entries) => {
    for (let tries = 1; tries <= 2; tries += 1) {
      const result = await send(entries).then(
        () => 'arrived',
        (error) => ({ error }),
      );
      if (result === 'arrived') return;
      if (tries === 2) onLost(entries, result.error);
    }
  };

  const shut = () => {
    clearTimeout(timer);
    const entries = group;
    group = [];
    if (entries.length > 0) chain = chain.then(() => deliver(entries));
  };

  const work = () => {
    isPlanned = false;
    for (const job of inbox.splice(0)) {
      if (job.tell) {
        shut();
        chain.then(job.tell);
        continue;
      }
      group.push(job.entry);
      if (group.length === size) shut();
      else if (group.length === 1) timer = setTimeout(shut, wait);
    }
  };

  const plan = (job) => {
    inbox.push(job);
    if (!isPlanned) queueMicrotask(work);
    isPlanned = true;
  };

  const flush = () => new Promise((tell) => plan({ tell }));

  return {
    add(entry) {
      if (!isOver) plan({ entry });
      return !isOver;
    },
    flush,
    close() {
      isOver = true;
      return flush();
    },
  };
}

export default createWaveRadio;
