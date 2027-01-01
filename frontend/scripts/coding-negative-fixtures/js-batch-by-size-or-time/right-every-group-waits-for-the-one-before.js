// Right: a function for each group that waits for the promise of the group before it
function createWaveRadio({ size, wait, send, onLost }) {
  let last = Promise.resolve('nothing yet');
  let isOver = false;
  let open;

  const begin = () => {
    const group = [];
    const before = last;
    let start;
    const started = new Promise((resolve) => {
      start = resolve;
    });
    const sendIt = async () => {
      await started;
      await before;
      let isLost = false;
      let reason;
      for (let tries = 0; tries < 2; tries += 1) {
        try {
          isLost = false;
          await send(group);
          break;
        } catch (error) {
          isLost = true;
          reason = error;
        }
      }
      if (isLost) onLost(group, reason);
    };
    const end = () => {
      clearTimeout(timer);
      open = undefined;
      start();
    };
    const timer = setTimeout(end, wait);
    const mine = { group, end, finished: sendIt() };
    return mine;
  };

  const flush = () => {
    if (open) {
      last = open.finished;
      open.end();
    }
    return last;
  };

  return {
    add(entry) {
      if (isOver) return false;
      if (!open) {
        open = begin();
        last = open.finished;
      }
      if (open.group.push(entry) === size) open.end();
      return true;
    },
    flush,
    close() {
      isOver = true;
      return flush();
    },
  };
}

export default createWaveRadio;
