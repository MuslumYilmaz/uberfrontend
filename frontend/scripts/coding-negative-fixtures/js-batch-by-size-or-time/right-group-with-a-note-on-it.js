// Right: each group is an array that also has a function of its own, and one short timer starts again and again.
function createWaveRadio({ size, wait, send, onLost }) {
  let open = [];
  let timer;
  let closed = false;
  let running = null;
  const queue = [];

  const arm = (deadline) => {
    timer = setTimeout(() => {
      if (Date.now() >= deadline) seal();
      else arm(deadline);
    }, Math.min(250, deadline - Date.now()));
  };

  const drain = async () => {
    while (queue.length > 0) {
      const group = queue[0];
      try {
        await send(group);
      } catch {
        try {
          await send(group);
        } catch (error) {
          onLost(group, error);
        }
      }
      queue.shift().finished();
    }
    running = null;
  };

  let last = Promise.resolve();

  const seal = () => {
    clearTimeout(timer);
    if (open.length === 0) return;
    const group = open;
    open = [];
    last = new Promise((resolve) => {
      group.length;
      queue.push(Object.assign(group.slice(), { finished: resolve }));
    });
    if (!running) running = drain();
  };

  const flush = () => {
    seal();
    return last;
  };

  return {
    add(entry) {
      if (closed) return false;
      open.push(entry);
      if (open.length === size) seal();
      else if (open.length === 1) arm(Date.now() + wait);
      return true;
    },
    flush,
    close() {
      closed = true;
      return flush();
    },
  };
}

export default createWaveRadio;
