// Wrong: sends the open group directly, also when other groups wait
// Fails: the promise of flush also waits for the groups that are already in the line
// Fails: the promise of flush does not wait for entries that come later
// Fails: flush does not call send when there is nothing to send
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
    clearTimeout(timer);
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
      const group = openGroup;
      openGroup = [];
      return group.length === 0 ? allSent : Promise.all([allSent, deliver(group)]);
    },
    close() {
      isClosed = true;
      return closeGroup();
    },
  };
}

export default createWaveRadio;
