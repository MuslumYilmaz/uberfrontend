// Wrong: closes a group only when it has more than size entries
// Fails: sends a group as soon as it has size entries
// Fails: a group has its full waiting time, also after a full group
// Fails: takes any value as an entry, also 0, undefined and the same value again
// Fails: sends every entry alone when size is 1
// Fails: makes several groups when many entries come at once
// Fails: the next group waits until the one before it has arrived
// Fails: loses no entry that comes while a group is on its way
// Fails: no group gets more than size entries, also when they have to wait
// Fails: a group whose time is over takes no more entries while it waits in the line
// Fails: an open group is not sent early because the radio is free again
// Fails: an array stays as it is after send has got it
// Fails: sends a failed group a second time, before all others
// Fails: gives a group to onLost when the second try fails too, and then goes on
// Fails: every group has two tries of its own
// Fails: the value of an answer and the reason of a failure do not matter
// Fails: flush sends the open group, and its promise waits until the group has arrived
// Fails: the promise of flush also waits for the groups that are already in the line
// Fails: the promise of flush waits for the second try, and a lost group does not reject it
// Fails: the promise of flush does not wait for entries that come later
// Fails: close sends the rest, and its promise waits for everything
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
      openGroup.push(entry);
      if (openGroup.length === 1) timer = setTimeout(closeGroup, wait);
      if (openGroup.length > size) closeGroup();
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
