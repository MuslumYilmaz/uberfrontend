// Right: keeps the records in a plain array and compares the values one by one, without making a key.
export default function createMessenger(options) {
  let records = [];
  let waiting = [];
  let joined = 0;

  const find = (warning) =>
    records.find((record) => options.sameFields.every((field) => record.last[field] === warning[field]));
  const isRunning = (record) => record.end > options.now();

  function join(warning) {
    let record = find(warning);
    if (!record) {
      record = { count: 0 };
      records.push(record);
    }
    joined += 1;
    waiting.push({ place: joined, since: options.now(), warning, heldBack: record.count });
    record.last = warning;
    record.count = 0;
    record.end = options.now() + options.quietFor;
  }

  function sendAll() {
    const group = waiting.splice(0);
    if (group.length === 0) return;
    const comeBack = () => {
      for (const item of group) {
        const index = waiting.findIndex((other) => other.place > item.place);
        waiting.splice(index === -1 ? waiting.length : index, 0, item);
      }
    };
    options.send(group.map(({ warning, heldBack }) => ({ warning, heldBack }))).then(undefined, comeBack);
  }

  function check() {
    const isFull = waiting.length >= options.groupSize;
    if (isFull || (waiting.length && waiting[0].since + options.maxWait <= options.now())) sendAll();
  }

  return {
    report(warning) {
      const record = find(warning);
      if (record && isRunning(record)) {
        record.count += 1;
        record.last = warning;
      } else {
        join(warning);
        check();
      }
    },
    reportUrgent(warning) {
      join(warning);
      sendAll();
    },
    tick() {
      const over = records.filter((record) => !isRunning(record));
      over.filter((record) => record.count > 0).forEach((record) => join(record.last));
      records = records.filter(isRunning);
      check();
    },
    flush: sendAll,
    get remembered() {
      return records.length;
    },
  };
}
