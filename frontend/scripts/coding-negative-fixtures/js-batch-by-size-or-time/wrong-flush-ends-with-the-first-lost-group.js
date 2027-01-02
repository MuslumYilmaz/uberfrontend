// Wrong: uses Promise.all, so the first lost group ends the waiting
// Fails: the promise of flush waits for the second try, and a lost group does not reject it
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let isClosed = false;
  let allSent = Promise.resolve();
  const pending = new Set();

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
    pending.add(mine);
    allSent = mine.catch(() => {}).then(() => pending.delete(mine));
    return allSent;
  };

  return {
    add(entry) {
      if (isClosed) return false;
      openGroup.push(entry);
      if (openGroup.length === 1) timer = setTimeout(closeGroup, wait);
      if (openGroup.length === size) closeGroup();
      return true;
    },
    flush() {
      closeGroup();
      return Promise.all(pending).catch(() => {});
    },
    close() {
      isClosed = true;
      closeGroup();
      return Promise.all(pending).catch(() => {});
    },
  };
}

export default createWaveRadio;
