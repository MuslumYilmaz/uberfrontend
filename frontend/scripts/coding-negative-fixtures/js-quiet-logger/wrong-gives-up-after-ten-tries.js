// Wrong: throws an entry away after ten groups that were lost.
// Fails: does not try again by itself, but with the next group

function createMessenger({ sameFields, quietFor, groupSize, maxWait, now, send }) {
  const records = new Map();
  let waiting = [];
  let nextId = 0;

  const keyOf = (warning) => JSON.stringify(sameFields.map((field) => warning[field]));

  const join = (key, warning) => {
    const heldBack = records.get(key)?.held ?? 0;
    records.set(key, { start: now(), held: 0, last: warning });
    waiting.push({ id: nextId++, at: now(), tries: 0, entry: { warning, heldBack } });
  };

  const ship = () => {
    if (!waiting.length) return;
    const batch = waiting;
    waiting = [];
    send(batch.map((item) => item.entry)).catch(() => {
      const again = batch.filter((item) => ++item.tries < 10);
      waiting = [...again, ...waiting].sort((a, b) => a.id - b.id);
    });
  };

  const shipIfDue = () => {
    if (waiting.length >= groupSize || (waiting.length && now() - waiting[0].at >= maxWait)) ship();
  };

  return {
    report(warning) {
      const key = keyOf(warning);
      const record = records.get(key);
      if (record && now() - record.start < quietFor) {
        record.held += 1;
        record.last = warning;
        return;
      }
      join(key, warning);
      shipIfDue();
    },
    reportUrgent(warning) {
      join(keyOf(warning), warning);
      ship();
    },
    tick() {
      for (const [key, record] of records) {
        if (now() - record.start < quietFor) continue;
        if (record.held > 0) join(key, record.last);
        else records.delete(key);
      }
      shipIfDue();
    },
    flush: ship,
    get remembered() {
      return records.size;
    },
  };
}

export default createMessenger;
