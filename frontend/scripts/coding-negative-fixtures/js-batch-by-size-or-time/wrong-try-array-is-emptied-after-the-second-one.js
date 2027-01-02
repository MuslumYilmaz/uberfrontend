// Wrong: The array is emptied after a second try that has arrived.
// Fails: an array stays as it is after send has got it
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
  let timer;
  let isClosed = false;
  let allSent = Promise.resolve();

  const deliver = async (group) => {
    try {
      await send(group);
      return;
    } catch {
      // second try below
    }
    try {
      await send(group);
      group.length = 0;
    } catch (error) {
      onLost(group, error);
    }
  };

  const flush = () => {
    clearTimeout(timer);
    if (openGroup.length > 0) {
      const group = openGroup;
      openGroup = [];
      allSent = allSent.then(() => deliver(group));
    }
    return allSent;
  };

  return {
    add(entry) {
      if (isClosed) return false;
      openGroup.push(entry);
      if (openGroup.length === size) flush();
      else if (openGroup.length === 1) timer = setTimeout(flush, wait);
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
