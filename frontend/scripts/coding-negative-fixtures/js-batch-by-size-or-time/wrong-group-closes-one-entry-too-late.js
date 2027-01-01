// Wrong: looks at the size before it adds the entry, so a full group goes out only when one more entry comes
// Fails: sends a group as soon as it has size entries
// Fails: a group has its full waiting time, also after a full group
// Fails: takes any value as an entry, also 0, undefined and the same value again
// Fails: sends every entry alone when size is 1
// Fails: loses no entry that comes while a group is on its way
// Fails: an array stays as it is after send has got it
// Fails: gives a group to onLost when the second try fails too, and then goes on
// Fails: every group has two tries of its own
// Fails: the value of an answer and the reason of a failure do not matter
// Fails: flush sends the open group, and its promise waits until the group has arrived
// Fails: the promise of flush also waits for the groups that are already in the line
// Fails: one timer runs while the open group has entries, and none at other times
// Fails: keeps two radios apart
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
      if (openGroup.length === size) closeGroup();
      openGroup.push(entry);
      if (openGroup.length === 1) timer = setTimeout(closeGroup, wait);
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
