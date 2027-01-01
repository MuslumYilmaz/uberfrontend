// Wrong: a flush during a second try is fulfilled before the group has arrived
// Fails: the promise of flush waits for the second try, and a lost group does not reject it
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let current = null;
  let isSending = false;
  let isClosed = false;
  const line = [];

  const deliver = async (group) => {
    current = group;
    try {
      await send(group);
    } catch {
      current = null;
      try {
        await send(group);
      } catch (error) {
        onLost(group, error);
      }
    }
    current = null;
  };

  const workOffLine = async () => {
    if (isSending) return;
    isSending = true;
    while (line.length > 0) {
      const next = line.shift();
      if (next.group) await deliver(next.group);
      else next.markReached();
    }
    isSending = false;
  };

  const moveToLine = () => {
    clearTimeout(timer);
    if (openGroup.length === 0) return;
    line.push({ group: openGroup });
    openGroup = [];
    workOffLine();
  };

  const flush = () => {
    moveToLine();
    if (!current && line.length === 0) return Promise.resolve();
    return new Promise((resolve) => {
      line.push({ markReached: resolve });
      workOffLine();
    });
  };

  return {
    add(entry) {
      if (isClosed) return false;
      openGroup.push(entry);
      if (openGroup.length === size) moveToLine();
      else if (openGroup.length === 1) timer = setTimeout(moveToLine, wait);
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
