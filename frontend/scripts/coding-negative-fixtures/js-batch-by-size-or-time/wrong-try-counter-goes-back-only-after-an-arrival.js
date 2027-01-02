// Wrong: keeps the number of failures after a lost group, so the next group has one try only
// Fails: every group has two tries of its own
// Fails: the promise of flush waits for the second try, and a lost group does not reject it
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let isClosed = false;
  let failures = 0;
  let allSent = Promise.resolve();

  const deliver = async (group) => {
    for (;;) {
      try {
        await send(group);
        failures = 0;
        return;
      } catch (error) {
        failures += 1;
        if (failures >= 2) {
          onLost(group, error);
          return;
        }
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
