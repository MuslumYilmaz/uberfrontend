// Wrong: lets the old timer run, and looks at the end whether its group is still open
// Fails: one timer runs while the open group has entries, and none at other times
// Fails: no timer is left after flush and after close
function createWaveRadio({ size, wait, send, onLost }) {
  let openGroup = [];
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
        const mine = openGroup;
        setTimeout(() => {
          if (mine === openGroup) closeGroup();
        }, wait);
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
