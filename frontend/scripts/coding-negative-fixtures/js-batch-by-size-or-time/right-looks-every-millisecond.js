// Right: an interval of 1 ms looks at the clock.
function createWaveRadio({ size, wait, send, onLost }) {
  let open = [];
  let since = 0;
  let ticker;
  let closed = false;
  let tail = Promise.resolve();

  const seal = () => {
    if (ticker !== undefined) {
      clearInterval(ticker);
      ticker = undefined;
    }
    if (open.length === 0) return;
    const group = open;
    open = [];
    tail = tail
      .then(() => send(group))
      .catch(() => send([...group]))
      .catch((error) => {
        onLost([...group], error);
      });
  };

  return {
    add(entry) {
      if (closed) return false;
      open.push(entry);
      if (open.length === size) {
        seal();
      } else if (open.length === 1) {
        since = Date.now();
        ticker = setInterval(() => {
          if (Date.now() - since >= wait) seal();
        }, 1);
      }
      return true;
    },
    flush() {
      seal();
      return tail;
    },
    close() {
      closed = true;
      seal();
      return tail;
    },
  };
}

export default createWaveRadio;
