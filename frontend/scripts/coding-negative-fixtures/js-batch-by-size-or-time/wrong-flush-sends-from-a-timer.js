// Wrong: starts its group in a timer of 0 ms
// Fails: flush sends the open group, and its promise waits until the group has arrived
// Fails: after a flush, the next group has its full waiting time
// Fails: the promise of flush also waits for the groups that are already in the line
// Fails: the promise of flush waits for the second try, and a lost group does not reject it
// Fails: the promise of flush does not wait for entries that come later
// Fails: flush does not call send when there is nothing to send
// Fails: no timer is left after flush and after close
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
      if (group.length === 0) return allSent;
      const pause = new Promise((resolve) => setTimeout(resolve, 0));
      allSent = Promise.all([allSent, pause]).then(() => deliver(group));
      return allSent;
    },
    close() {
      isClosed = true;
      return closeGroup();
    },
  };
}

export default createWaveRadio;
