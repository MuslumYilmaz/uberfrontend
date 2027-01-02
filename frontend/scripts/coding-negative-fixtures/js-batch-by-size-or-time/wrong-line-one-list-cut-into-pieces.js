// Wrong: keeps one list of entries and cuts a group out of it only when the radio is free
// Fails: a group whose time is over takes no more entries while it waits in the line
// Fails: the promise of flush also waits for the groups that are already in the line
// Fails: the promise of flush does not wait for entries that come later
function createWaveRadio({ size, wait, send, onLost }) {
  const entries = [];
  let due = 0;
  let timer;
  let isClosed = false;
  let isSending = false;
  let resolvers = [];

  const start = async () => {
    if (isSending) return;
    isSending = true;
    while (due > 0) {
      const group = entries.splice(0, size);
      due = Math.max(0, due - group.length);
      try {
        await send(group);
      } catch {
        await send(group).catch((error) => onLost(group, error));
      }
    }
    isSending = false;
    resolvers.forEach((resolve) => resolve());
    resolvers = [];
  };

  const closeAll = () => {
    clearTimeout(timer);
    timer = undefined;
    due = entries.length;
    start();
  };

  const flush = () => {
    closeAll();
    if (!isSending) return Promise.resolve();
    return new Promise((resolve) => {
      resolvers.push(resolve);
    });
  };

  return {
    add(entry) {
      if (isClosed) return false;
      entries.push(entry);
      if (entries.length - due >= size) closeAll();
      else timer ??= setTimeout(closeAll, wait);
      return true;
    },
    flush,
    close() {
      isClosed = true;
      return flush();
    },
  };
}

export default createWaveRadio;
