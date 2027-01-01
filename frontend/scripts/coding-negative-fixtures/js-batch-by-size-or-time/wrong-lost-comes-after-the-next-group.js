// Wrong: starts the next group and calls onLost after that
// Fails: gives a group to onLost when the second try fails too, and then goes on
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
    let problem;
    try {
      await send(group).catch(() => send(group));
    } catch (error) {
      problem = { error };
    }
    isSending = false;
    sendNext();
    if (problem) onLost(group, problem.error);
    finish();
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
