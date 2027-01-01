// Wrong: sets the flag back one promise callback after the end of the loop, so a group that comes in between stays in the line
// Fails: flush sends the open group, and its promise waits until the group has arrived
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let isSending = false;
  let isClosed = false;
  const line = [];

  const deliver = async (group) => {
    try {
      await send(group);
    } catch {
      try {
        await send(group);
      } catch (error) {
        onLost(group, error);
      }
    }
  };

  const workOffLine = async () => {
    while (line.length > 0) {
      const next = line.shift();
      if (next.group) await deliver(next.group);
      else next.markReached();
    }
  };

  const start = () => {
    if (isSending) return;
    isSending = true;
    workOffLine().then(() => {
      isSending = false;
    });
  };

  const moveToLine = () => {
    clearTimeout(timer);
    if (openGroup.length === 0) return;
    line.push({ group: openGroup });
    openGroup = [];
    start();
  };

  const flush = () => {
    moveToLine();
    return new Promise((resolve) => {
      line.push({ markReached: resolve });
      start();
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
