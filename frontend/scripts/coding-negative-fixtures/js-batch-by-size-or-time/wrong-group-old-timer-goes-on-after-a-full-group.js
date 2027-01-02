// Wrong: clears the timer only in flush and close
// Fails: a group has its full waiting time, also after a full group
// Fails: an open group is not sent early because the radio is free again
// Fails: one timer runs while the open group has entries, and none at other times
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

  return {
    add(entry) {
      if (isClosed) return false;
      openGroup.push(entry);
      if (openGroup.length === 1) timer = setTimeout(closeGroup, wait);
      if (openGroup.length === size) closeGroup();
      return true;
    },
    flush() {
      clearTimeout(timer);
      return closeGroup();
    },
    close() {
      isClosed = true;
      clearTimeout(timer);
      return closeGroup();
    },
  };
}

export default createWaveRadio;
