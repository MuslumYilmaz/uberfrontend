// Wrong: The first entry of a group is found by its value, so the same value again starts the time again.
// Fails: a later entry does not start the waiting time again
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
      else if (openGroup.indexOf(entry) === 0) {
        clearTimeout(timer);
        timer = setTimeout(moveToLine, wait);
      }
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
