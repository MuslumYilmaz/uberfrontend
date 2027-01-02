// Wrong: refuses entries while a group is on its way
// Fails: sends every entry alone when size is 1
// Fails: makes several groups when many entries come at once
// Fails: add returns true for every entry that it takes
// Fails: the next group waits until the one before it has arrived
// Fails: loses no entry that comes while a group is on its way
// Fails: no group gets more than size entries, also when they have to wait
// Fails: the waiting time goes on while another group is on its way
// Fails: a group whose time is over takes no more entries while it waits in the line
// Fails: an open group is not sent early because the radio is free again
// Fails: an array stays as it is after send has got it
// Fails: sends a failed group a second time, before all others
// Fails: puts no new entry into the second try
// Fails: gives a group to onLost when the second try fails too, and then goes on
// Fails: every group has two tries of its own
// Fails: the value of an answer and the reason of a failure do not matter
// Fails: the promise of flush also waits for the groups that are already in the line
// Fails: the promise of flush waits for the second try, and a lost group does not reject it
// Fails: the promise of flush does not wait for entries that come later
// Fails: close sends the rest, and its promise waits for everything
// Fails: one timer runs while the open group has entries, and none at other times
// Fails: no timer is left after flush and after close
// Fails: keeps two radios apart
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
    line.push(openGroup);
    closedGroups += 1;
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
      if (isClosed || isSending) return false;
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
