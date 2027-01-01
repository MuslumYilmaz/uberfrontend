// Right: a WritableStream keeps the order, and flush returns the promise of the last write
function createWaveRadio({ size, wait, send, onLost }) {
  const stream = new WritableStream({
    async write(group) {
      for (const isLast of [false, true]) {
        try {
          await send(group);
          return;
        } catch (error) {
          if (isLast) onLost(group, error);
        }
      }
    },
  });
  const writer = stream.getWriter();
  let collected = [];
  let timer = null;
  let lastWrite = Promise.resolve();
  let isOpen = true;

  const cut = () => {
    clearTimeout(timer);
    timer = null;
    if (collected.length > 0) lastWrite = writer.write(collected.splice(0));
    return lastWrite;
  };

  return {
    add(entry) {
      if (!isOpen) return false;
      if (collected.push(entry) >= size) cut();
      else timer ??= setTimeout(cut, wait);
      return true;
    },
    flush: () => cut(),
    close: () => {
      isOpen = false;
      return cut();
    },
  };
}

export default createWaveRadio;
