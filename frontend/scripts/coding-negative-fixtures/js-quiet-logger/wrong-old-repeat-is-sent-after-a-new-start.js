// Wrong: sends the last repeat later, although report or reportUrgent has let the warning through again since then.
// Fails: lets the warning through again after exactly quietFor seconds
// Fails: starts a new quiet time for report and tick

function createMessenger({ sameFields, quietFor, groupSize, maxWait, now, send }) {
  const quiet = new Map();
  const lastRepeat = new Map();
  let waiting = [];
  let nextNumber = 0;

  const keyOf = (warning) => JSON.stringify(sameFields.map((field) => warning[field]));

  const letThrough = (key, warning) => {
    const heldBack = quiet.get(key)?.heldBack ?? 0;
    quiet.set(key, { startedAt: now(), heldBack: 0 });
    waiting.push({ number: nextNumber++, joinedAt: now(), entry: { warning, heldBack } });
  };

  const sendGroup = () => {
    if (waiting.length === 0) return;
    const group = waiting;
    waiting = [];
    send(group.map(({ entry }) => entry)).catch(() => {
      waiting = [...group, ...waiting].sort((a, b) => a.number - b.number);
    });
  };

  const sendIfDue = () => {
    if (waiting.length >= groupSize || (waiting.length > 0 && now() - waiting[0].joinedAt >= maxWait)) sendGroup();
  };

  return {
    report(warning) {
      const key = keyOf(warning);
      const known = quiet.get(key);
      if (known && now() - known.startedAt < quietFor) {
        known.heldBack += 1;
        lastRepeat.set(key, warning);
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
        if (lastRepeat.has(key)) {
          const warning = lastRepeat.get(key);
          lastRepeat.delete(key);
          letThrough(key, warning);
        } else {
          quiet.delete(key);
        }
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
