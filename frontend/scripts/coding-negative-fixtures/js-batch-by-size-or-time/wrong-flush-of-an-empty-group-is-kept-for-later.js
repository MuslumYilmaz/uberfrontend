// Wrong: A flush without an open group stays in the mind of the code, and the next entry goes out too early.
// Fails: after a flush, the next group has its full waiting time
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let isSending = false;
  let isClosed = false;
  let flushOpenWhenFree = false;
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
    if (isSending) return;
    isSending = true;
    while (line.length > 0) {
      const next = line.shift();
      if (next.group) await deliver(next.group);
      else next.markReached();
    }
    isSending = false;
    if (flushOpenWhenFree) {
      flushOpenWhenFree = false;
      moveToLine();
    }
  };

  const moveToLine = () => {
    clearTimeout(timer);
    if (openGroup.length === 0) return;
    flushOpenWhenFree = false;
    line.push({ group: openGroup });
    openGroup = [];
    workOffLine();
  };

  const flush = () => {
    if (openGroup.length === 0 && isSending) flushOpenWhenFree = true;
    else moveToLine();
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
