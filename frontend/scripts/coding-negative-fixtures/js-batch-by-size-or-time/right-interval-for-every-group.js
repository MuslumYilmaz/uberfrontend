// Right: every group has an interval of its own, and flush waits for a set of promises
function createWaveRadio({ size, wait, send, onLost }) {
  const pending = new Set();
  let front = Promise.resolve();
  let open = null;
  let isClosed = false;

  const deliver = async (entries) => {
    for (let tries = 1; tries <= 2; tries += 1) {
      const [result] = await Promise.allSettled([send(entries)]);
      if (result.status === 'fulfilled') return;
      if (tries === 2) onLost(entries, result.reason);
    }
  };

  const shut = () => {
    if (!open) return;
    const { entries, interval } = open;
    clearInterval(interval);
    open = null;
    const job = front.then(() => deliver([...entries]));
    front = job;
    pending.add(job);
    job.then(() => pending.delete(job));
  };

  return {
    add(entry) {
      if (isClosed) return false;
      open ??= { entries: [], interval: setInterval(shut, wait) };
      open.entries.push(entry);
      if (open.entries.length === size) shut();
      return true;
    },
    flush() {
      shut();
      return Promise.all(pending);
    },
    close() {
      isClosed = true;
      return this.flush();
    },
  };
}

export default createWaveRadio;
