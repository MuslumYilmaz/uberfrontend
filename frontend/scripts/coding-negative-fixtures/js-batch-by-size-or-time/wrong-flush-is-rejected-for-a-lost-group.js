// Wrong: passes the error of a lost group on to the caller of flush
// Fails: the promise of flush waits for the second try, and a lost group does not reject it
// Fails: close sends the rest, and its promise waits for everything
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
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
        throw error;
      }
    }
  };

  const closeGroup = () => {
    clearTimeout(timer);
    if (openGroup.length === 0) return allSent;
    const group = openGroup;
    openGroup = [];
    const mine = allSent.then(() => deliver(group));
    allSent = mine.catch(() => {});
    return mine;
  };

  return {
    add(entry) {
      if (isClosed) return false;
      openGroup.push(entry);
      if (openGroup.length === 1) timer = setTimeout(() => closeGroup().catch(() => {}), wait);
      if (openGroup.length === size) closeGroup().catch(() => {});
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
