// Wrong: adds a then for a counter, and nobody handles the rejection of this second promise
// Fails: sends a failed group a second time, before all others
// Fails: puts no new entry into the second try
// Fails: gives a group to onLost when the second try fails too, and then goes on
// Fails: every group has two tries of its own
// Fails: the promise of flush waits for the second try, and a lost group does not reject it
// Fails: close sends the rest, and its promise waits for everything
// Fails: no timer is left after flush and after close
// Fails: keeps two radios apart
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let isClosed = false;
  let arrived = 0;
  let allSent = Promise.resolve();

  const deliver = async (group) => {
    try {
      const first = send(group);
      first.then(() => {
        arrived += group.length;
      });
      await first;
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
