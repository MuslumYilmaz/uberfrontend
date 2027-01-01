// Wrong: asks every 50 ms whether the first entry is older than wait, and misses the moment when it is exactly as old
// Fails: sends a smaller group when its first entry is exactly wait milliseconds old
// Fails: a later entry does not start the waiting time again
// Fails: a group has its full waiting time, also after a full group
// Fails: a group has its full waiting time, also after an old group
// Fails: takes any value as an entry, also 0, undefined and the same value again
// Fails: makes several groups when many entries come at once
// Fails: no group gets more than size entries, also when they have to wait
// Fails: the waiting time goes on while another group is on its way
// Fails: a group whose time is over takes no more entries while it waits in the line
// Fails: an open group is not sent early because the radio is free again
// Fails: an array stays as it is after send has got it
// Fails: puts no new entry into the second try
// Fails: gives a group to onLost when the second try fails too, and then goes on
// Fails: after a flush, the next group has its full waiting time
// Fails: the promise of flush does not wait for entries that come later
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
      if (openGroup.length === 1) {
        const startedAt = Date.now();
        timer = setInterval(() => {
          if (Date.now() - startedAt > wait) closeGroup();
        }, 50);
      }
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
