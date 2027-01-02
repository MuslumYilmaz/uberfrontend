// Wrong: has room for one waiting group only, and a newer one replaces it
// Fails: the next group waits until the one before it has arrived
// Fails: no group gets more than size entries, also when they have to wait
// Fails: a group whose time is over takes no more entries while it waits in the line
// Fails: sends a failed group a second time, before all others
// Fails: every group has two tries of its own
// Fails: the value of an answer and the reason of a failure do not matter
// Fails: the promise of flush also waits for the groups that are already in the line
// Fails: the promise of flush does not wait for entries that come later
// Fails: close sends the rest, and its promise waits for everything
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let isClosed = false;
  let isSending = false;
  const line = [];
  let waiting = [];
  let closedGroups = 0;
  let finishedGroups = 0;

  const finish = () => {
    finishedGroups += 1;
    const done = waiting.filter(({ number }) => number <= finishedGroups);
    waiting = waiting.filter(({ number }) => number > finishedGroups);
    done.forEach(({ resolve }) => resolve());
  };

  const sendNext = async () => {
    if (isSending || line.length === 0) return;
    isSending = true;
    const group = line.shift();
    try {
      await send(group);
    } catch {
      await send(group).catch((error) => onLost(group, error));
    }
    isSending = false;
    finish();
    sendNext();
  };

  const closeGroup = () => {
    clearTimeout(timer);
    if (openGroup.length === 0) return;
    if (line.length === 0) closedGroups += 1;
    line[0] = openGroup;
    openGroup = [];
    sendNext();
  };

  const flush = () => {
    closeGroup();
    const number = closedGroups;
    if (number === finishedGroups) return Promise.resolve();
    return new Promise((resolve) => {
      waiting.push({ number, resolve });
    });
  };

  return {
    add(entry) {
      if (isClosed) return false;
      openGroup.push(entry);
      if (openGroup.length === 1) timer = setTimeout(closeGroup, wait);
      if (openGroup.length === size) closeGroup();
      return true;
    },
    flush,
    close() {
      isClosed = true;
      return flush();
    },
  };
}

export default createWaveRadio;
