// Wrong: does not close the group when the radio is busy, so a later entry can still join it
// Fails: the promise of flush does not wait for entries that come later
// Fails: no timer is left after flush and after close
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let isClosed = false;
  let isSending = false;
  let isWished = false;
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
    if (isWished && line.length === 0) closeGroup();
    sendNext();
  };

  const closeGroup = () => {
    clearTimeout(timer);
    if (openGroup.length === 0) return;
    line.push(openGroup);
    closedGroups += 1;
    openGroup = [];
    isWished = false;
    sendNext();
  };

  const flush = () => {
    if (isSending && openGroup.length > 0) isWished = true;
    else closeGroup();
    const number = closedGroups + (isWished ? 1 : 0);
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
