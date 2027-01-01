// Wrong: a full group that waits in the line keeps its timer until it is sent
// Fails: one timer runs while the open group has entries, and none at other times
function createWaveRadio({ size, wait, send, onLost }) {
  let open = null;
  let busy = false;
  let closed = false;
  const line = [];

  const deliver = async (entries) => {
    try {
      await send(entries);
    } catch {
      try {
        await send(entries);
      } catch (error) {
        onLost(entries, error);
      }
    }
  };

  const pump = async () => {
    if (busy) return;
    busy = true;
    while (line.length > 0) {
      const next = line.shift();
      if (next.resolve) {
        next.resolve();
      } else {
        clearTimeout(next.timer);
        await deliver(next.entries);
      }
    }
    busy = false;
  };

  const seal = () => {
    line.push(open);
    open = null;
    pump();
  };

  const flush = () => {
    if (open) {
      clearTimeout(open.timer);
      seal();
    }
    return new Promise((resolve) => {
      line.push({ resolve });
      pump();
    });
  };

  return {
    add(entry) {
      if (closed) return false;
      if (!open) {
        const group = { entries: [], timer: undefined };
        open = group;
        if (size > 1) {
          group.timer = setTimeout(() => {
            if (open === group) seal();
          }, wait);
        }
      }
      open.entries.push(entry);
      if (open.entries.length === size) seal();
      return true;
    },
    flush,
    close() {
      closed = true;
      return flush();
    },
  };
}

export default createWaveRadio;
