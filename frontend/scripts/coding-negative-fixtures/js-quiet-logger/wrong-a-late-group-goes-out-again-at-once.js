// Wrong: sends a failed group again at once when its first warning has waited long enough.
// Fails: counts the waiting time of a failed warning from the moment when it joined
// Fails: brings a failed group of reportUrgent back, too

function createMessenger({ sameFields, quietFor, groupSize, maxWait, now, send }) {
  const quiet = new Map();
  let waiting = [];
  let seq = 0;
  const keyOf = (w) => JSON.stringify(sameFields.map((f) => w[f]));
  const isOld = () => waiting.length > 0 && now() - waiting[0].joined >= maxWait;

  const letThrough = (key, warning) => {
    const heldBack = quiet.get(key)?.count ?? 0;
    quiet.set(key, { start: now(), count: 0, last: warning });
    waiting.push({ seq: seq++, joined: now(), entry: { warning, heldBack } });
  };

  const dispatch = () => {
    if (waiting.length === 0) return;
    const batch = waiting;
    waiting = [];
    send(batch.map((item) => item.entry)).catch(() => {
      waiting = [...batch, ...waiting].sort((a, b) => a.seq - b.seq);
      if (isOld()) dispatch();
    });
  };

  const check = () => {
    if (waiting.length >= groupSize || isOld()) dispatch();
  };

  return {
    report(warning) {
      const key = keyOf(warning);
      const q = quiet.get(key);
      if (q && now() - q.start < quietFor) {
        q.count += 1;
        q.last = warning;
        return;
      }
      letThrough(key, warning);
      check();
    },
    reportUrgent(warning) {
      letThrough(keyOf(warning), warning);
      dispatch();
    },
    tick() {
      for (const [key, q] of quiet) {
        if (now() - q.start < quietFor) continue;
        if (q.count > 0) letThrough(key, q.last);
        else quiet.delete(key);
      }
      check();
    },
    flush() {
      dispatch();
    },
    get remembered() {
      return quiet.size;
    },
  };
}

export default createMessenger;
