// Right: add compares the clock with the time of the first entry, so a late timer does not matter
function createWaveRadio({ size, wait, send, onLost }) {
  let group = [];
  let readyAt = 0;
  let timer;
  let isClosed = false;
  let chain = Promise.resolve();

  const attempt = (entries, next) => () => send([...entries]).catch(next);

  const shut = () => {
    clearTimeout(timer);
    if (group.length === 0) return chain;
    const entries = group;
    group = [];
    const giveUp = (error) => {
      onLost([...entries], error);
    };
    chain = chain.then(attempt(entries, attempt(entries, giveUp)));
    return chain;
  };

  return {
    add(entry) {
      if (isClosed) return false;
      if (group.length > 0 && Date.now() >= readyAt) shut();
      group.push(entry);
      if (group.length === 1) {
        readyAt = Date.now() + wait;
        timer = setTimeout(shut, wait);
      }
      if (group.length === size) shut();
      return true;
    },
    flush: shut,
    close() {
      isClosed = true;
      return shut();
    },
  };
}

export default createWaveRadio;
