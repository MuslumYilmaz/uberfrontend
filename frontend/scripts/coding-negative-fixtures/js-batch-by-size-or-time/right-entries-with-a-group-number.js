// Right: one list of entries, and every entry knows the number of its group
function createWaveRadio({ size, wait, send, onLost }) {
  let entries = [];
  let openNumber = 1;
  let sending = null;
  let timer = null;
  let isOver = false;

  const countOpen = () => entries.filter(({ number }) => number === openNumber).length;

  const run = async () => {
    while (entries.length > 0 && entries[0].number < openNumber) {
      const { number } = entries[0];
      const values = entries.filter((one) => one.number === number).map(({ value }) => value);
      await send(values)
        .catch(() => send(values))
        .catch((error) => onLost(values, error));
      const rest = entries.filter((one) => one.number !== number);
      entries.filter((one) => one.number === number).forEach(({ tell }) => tell());
      entries = rest;
    }
    sending = null;
  };

  const shut = () => {
    clearTimeout(timer);
    timer = null;
    if (countOpen() === 0) return;
    openNumber += 1;
    sending ??= run();
  };

  const flush = () => {
    shut();
    return Promise.all(entries.map(({ arrived }) => arrived));
  };

  return {
    add(value) {
      if (isOver) return false;
      const one = { value, number: openNumber };
      one.arrived = new Promise((resolve) => {
        one.tell = resolve;
      });
      entries.push(one);
      timer ??= setTimeout(shut, wait);
      if (countOpen() === size) shut();
      return true;
    },
    flush,
    close: () => {
      isOver = true;
      return flush();
    },
  };
}

export default createWaveRadio;
