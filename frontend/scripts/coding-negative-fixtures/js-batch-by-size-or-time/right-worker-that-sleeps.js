// Right: one endless async worker that sleeps on a promise until a group is closed
function createWaveRadio({ size, wait, send, onLost }) {
  const line = [];
  let current = null;
  let wakeUp = () => {};
  let accepts = true;

  const shut = () => {
    if (!current) return;
    clearTimeout(current.timer);
    line.push(current);
    current = null;
    wakeUp();
  };

  (async () => {
    for (;;) {
      while (line.length === 0) {
        await new Promise((resolve) => {
          wakeUp = resolve;
        });
      }
      const { entries, setDone } = line[0];
      for (const isLast of [false, true]) {
        try {
          await send(entries.slice());
          break;
        } catch (error) {
          if (isLast) onLost(entries, error);
        }
      }
      line.shift();
      setDone();
    }
  })();

  const flush = async () => {
    shut();
    await Promise.all(line.map(({ done }) => done));
  };

  return {
    add(entry) {
      if (!accepts) return false;
      if (!current) {
        current = { entries: [], timer: setTimeout(shut, wait) };
        current.done = new Promise((resolve) => {
          current.setDone = resolve;
        });
      }
      if (current.entries.push(entry) === size) shut();
      return true;
    },
    flush,
    close() {
      accepts = false;
      return flush();
    },
  };
}

export default createWaveRadio;
