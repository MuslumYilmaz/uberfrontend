// Right: async methods, a Map inside a Map for every field, and report forgets old records too.
export default function createMessenger({ sameFields, quietFor, groupSize, maxWait, now, send }) {
  const root = new Map();
  let records = [];
  let waiting = new Map();
  let total = 0;

  const nodeOf = (warning) => {
    let node = root;
    for (const field of sameFields) {
      if (!node.has(warning[field])) node.set(warning[field], new Map());
      node = node.get(warning[field]);
    }
    return node;
  };

  const forget = (record) => {
    records = records.filter((other) => other !== record);
    const path = [root];
    for (const field of sameFields) path.push(path.at(-1).get(record.last[field]));
    path.at(-1).delete('record');
    for (let level = sameFields.length; level > 0 && path[level].size === 0; level -= 1) {
      path[level - 1].delete(record.last[sameFields[level - 1]]);
    }
  };

  const letThrough = (warning) => {
    const node = nodeOf(warning);
    const old = node.get('record');
    if (old) records = records.filter((other) => other !== old);
    const record = { startedAt: now(), count: 0, last: warning };
    node.set('record', record);
    records.push(record);
    waiting.set((total += 1), { time: now(), entry: { warning, heldBack: old ? old.count : 0 } });
  };

  const deliver = async () => {
    if (!waiting.size) return;
    const group = waiting;
    waiting = new Map();
    const arrived = await send([...group.values()].map(({ entry }) => ({ ...entry }))).then(() => true, () => false);
    if (!arrived) waiting = new Map([...group, ...waiting].sort(([a], [b]) => a - b));
  };

  const deliverIfDue = async () => {
    const [first] = waiting.values();
    if (first && (waiting.size >= groupSize || now() - first.time >= maxWait)) await deliver();
  };

  return {
    async report(warning) {
      for (const record of records.filter((r) => r.count === 0 && now() - r.startedAt >= quietFor)) forget(record);
      const record = nodeOf(warning).get('record');
      if (record && now() - record.startedAt < quietFor) {
        record.count += 1;
        record.last = warning;
        return;
      }
      letThrough(warning);
      await deliverIfDue();
    },
    async reportUrgent(warning) {
      letThrough(warning);
      await deliver();
    },
    async tick() {
      for (const record of records.filter((r) => now() - r.startedAt >= quietFor)) {
        if (record.count) letThrough(record.last);
        else forget(record);
      }
      await deliverIfDue();
    },
    async flush() {
      await deliver();
    },
    get remembered() {
      return records.length;
    },
  };
}
