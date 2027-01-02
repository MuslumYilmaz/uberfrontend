// Wrong: puts the failed entries back in front of the open group
// Fails: puts no new entry into the second try
// Fails: every group has two tries of its own
// Fails: the promise of flush waits for the second try, and a lost group does not reject it
// Fails: close sends the rest, and its promise waits for everything
// Fails: keeps two radios apart
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let isClosed = false;
  let isSending = false;
  const line = [];
  let wasHereBefore = false;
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
    } catch (error) {
      if (wasHereBefore) {
        onLost(group, error);
        wasHereBefore = false;
      } else {
        wasHereBefore = true;
        line.unshift([...group, ...openGroup]);
        openGroup = [];
        clearTimeout(timer);
        closedGroups += 1;
      }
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
