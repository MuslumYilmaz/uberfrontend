// Wrong: does not send exactly after maxWait.
// Fails: sends a group when the first warning in the list has waited maxWait seconds
// Fails: starts the quiet time when the warning joins the list, and not when its group goes out
// Fails: lets the last warning that was held back through when its quiet time is over
// Fails: counts the waiting time of a failed warning from the moment when it joined
// Fails: brings a failed group of reportUrgent back, too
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
    waiting.push({ number: nextNumber, joinedAt: time, entry: { warning, heldBack } });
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
    const isOld = waiting.length > 0 && now() - waiting[0].joinedAt > maxWait;
    if (isFull || isOld) sendGroup();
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
