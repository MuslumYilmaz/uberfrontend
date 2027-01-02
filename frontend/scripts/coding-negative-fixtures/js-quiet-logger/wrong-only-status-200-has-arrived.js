// Wrong: takes a group for lost when its promise is fulfilled with anything but the status 200.
// Fails: sends nothing twice while a group is on its way, or after it has arrived
// Fails: does not try again by itself, but with the next group

function createMessenger({ sameFields, quietFor, groupSize, maxWait, now, send }) {
  const quiet = new Map();
  let waiting = [];
  let seq = 0;
  const keyOf = (w) => JSON.stringify(sameFields.map((f) => w[f]));

  const letThrough = (key, warning) => {
    const heldBack = quiet.get(key)?.count ?? 0;
    quiet.set(key, { start: now(), count: 0, last: warning });
    waiting.push({ seq: seq++, joined: now(), entry: { warning, heldBack } });
  };

  const dispatch = async () => {
    if (waiting.length === 0) return;
    const batch = waiting;
    waiting = [];
    try {
      const response = await send(batch.map((item) => item.entry));
      if (response?.status !== 200) throw new Error('Send failed');
    } catch {
      waiting = [...batch, ...waiting].sort((a, b) => a.seq - b.seq);
    }
  };

  const check = () => {
    if (waiting.length >= groupSize || (waiting.length > 0 && now() - waiting[0].joined >= maxWait)) dispatch();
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
