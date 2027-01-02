// Wrong: a repeat changes the entry that is still in the waiting list.
// Fails: holds the same warning back during its quiet time
// Fails: does not change heldBack while the warning waits in the list
// Fails: sends at most one group, with everything that waits
// Fails: forgets a warning whose quiet time is over
// Fails: sends the whole waiting list at once, and the urgent warning is the last one
// Fails: keeps heldBack when a group fails, and counts new repeats for the next time
function createMessenger({ sameFields, quietFor, groupSize, maxWait, now, send }) {
  // One entry for each warning whose quiet time is running: key -> { startedAt, heldBack, last }.
  const quiet = new Map();
  // The warnings that wait for the next group, in the order in which they joined.
  let waiting = [];
  let nextNumber = 0;

  // The values always stand in the order of sameFields. JSON keeps 7 and '7' apart, and one value from the next.
  const keyOf = (warning) => JSON.stringify(sameFields.map((field) => warning[field]));

  const letThrough = (key, warning) => {
    const time = now();
    const heldBack = quiet.get(key)?.heldBack ?? 0;
    quiet.set(key, { startedAt: time, heldBack: 0, last: warning });
    const entry = { warning, heldBack };
    waiting.push({ number: nextNumber, joinedAt: time, entry });
    quiet.get(key).entry = entry;
    nextNumber += 1;
  };

  const sendGroup = async () => {
    if (waiting.length === 0) return;
    const group = waiting;
    waiting = []; // Before the await, so that no other call can send the same warnings.
    try {
      await send(group.map(({ entry }) => entry));
    } catch {
      waiting = [...group, ...waiting].sort((a, b) => a.number - b.number);
    }
  };

  const sendIfDue = () => {
    const isFull = waiting.length >= groupSize;
    const isOld = waiting.length > 0 && now() - waiting[0].joinedAt >= maxWait;
    if (isFull || isOld) sendGroup();
  };

  return {
    report(warning) {
      const key = keyOf(warning);
      const known = quiet.get(key);
      if (known && now() - known.startedAt < quietFor) {
        const isWaiting = waiting.some(({ entry }) => entry === known.entry);
        if (isWaiting) known.entry.heldBack += 1;
        else known.heldBack += 1;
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
