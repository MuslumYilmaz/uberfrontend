// Wrong: looks at the clock every 10 ms, also when no entry waits
// Fails: sends a smaller group when its first entry is exactly wait milliseconds old
// Fails: one timer runs while the open group has entries, and none at other times
// Fails: no timer is left after flush and after close
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let firstAt;
  let isClosed = false;
  let allSent = Promise.resolve();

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

  const closeGroup = () => {
    if (openGroup.length === 0) return allSent;
    const group = openGroup;
    openGroup = [];
    allSent = allSent.then(() => deliver(group));
    return allSent;
  };

  setInterval(() => {
    if (openGroup.length > 0 && Date.now() - firstAt >= wait) closeGroup();
  }, 10);

  return {
    add(entry) {
      if (isClosed) return false;
      openGroup.push(entry);
      if (openGroup.length === 1) firstAt = Date.now();
      if (openGroup.length === size) closeGroup();
      return true;
    },
    flush() {
      return closeGroup();
    },
    close() {
      isClosed = true;
      return closeGroup();
    },
  };
}

export default createWaveRadio;
