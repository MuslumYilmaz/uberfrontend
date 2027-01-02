// Wrong: starts a new timer as soon as a group is closed, and not with the next entry
// Fails: a group has its full waiting time, also after a full group
// Fails: a group has its full waiting time, also after an old group
// Fails: a group whose time is over takes no more entries while it waits in the line
// Fails: an open group is not sent early because the radio is free again
// Fails: one timer runs while the open group has entries, and none at other times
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
    timer = isClosed ? undefined : setTimeout(closeGroup, wait);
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
      timer ??= setTimeout(closeGroup, wait);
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
