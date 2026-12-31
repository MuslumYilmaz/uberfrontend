// Wrong: empties the list that send got when the group has arrived.
// Fails: does not change a warning, or a list that send got

function createMessenger({ sameFields, quietFor, groupSize, maxWait, now, send }) {
  const quiet = new Map();
  let waiting = [];
  let nextNumber = 0;

  const keyOf = (warning) => JSON.stringify(sameFields.map((field) => warning[field]));

  const letThrough = (key, warning) => {
    const time = now();
    const heldBack = quiet.get(key)?.heldBack ?? 0;
    quiet.set(key, { startedAt: time, heldBack: 0, last: warning });
    waiting.push({ number: nextNumber++, joinedAt: time, entry: { warning, heldBack } });
  };

  const sendGroup = () => {
    if (waiting.length === 0) return;
    const group = waiting;
    waiting = [];
    const entries = group.map(({ entry }) => entry);
    send(entries).then(
      () => {
        entries.length = 0;
      },
      () => {
        waiting = [...group, ...waiting].sort((a, b) => a.number - b.number);
      },
    );
  };

  const sendIfDue = () => {
    if (waiting.length === 0) return;
    if (waiting.length >= groupSize || now() - waiting[0].joinedAt >= maxWait) sendGroup();
  };

  return {
    report(warning) {
      const key = keyOf(warning);
      const known = quiet.get(key);
      if (known && now() - known.startedAt < quietFor) {
        known.heldBack += 1;
        known.last = warning;
        return;
      }
      letThrough(key, warning);
      sendIfDue();
    },
    reportUrgent(warning) {
      letThrough(keyOf(warning), warning);
      sendGroup();
    },
    tick() {
      for (const [key, known] of quiet) {
        if (now() - known.startedAt < quietFor) continue;
        if (known.heldBack > 0) letThrough(key, known.last);
        else quiet.delete(key);
      }
      sendIfDue();
    },
    flush() {
      sendGroup();
    },
    get remembered() {
      return quiet.size;
    },
  };
}

export default createMessenger;
