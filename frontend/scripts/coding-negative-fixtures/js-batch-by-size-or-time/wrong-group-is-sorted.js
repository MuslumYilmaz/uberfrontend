// Wrong: sorts the entries before it sends them
// Fails: sends a group as soon as it has size entries
// Fails: sends a smaller group when its first entry is exactly wait milliseconds old
// Fails: a later entry does not start the waiting time again
// Fails: a group has its full waiting time, also after a full group
// Fails: takes any value as an entry, also 0, undefined and the same value again
// Fails: loses no entry that comes while a group is on its way
// Fails: an open group is not sent early because the radio is free again
// Fails: an array stays as it is after send has got it
// Fails: flush sends the open group, and its promise waits until the group has arrived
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
    group.sort((a, b) => a - b);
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
      return closeGroup();
    },
    close() {
      isClosed = true;
      return closeGroup();
    },
  };
}

export default createWaveRadio;
