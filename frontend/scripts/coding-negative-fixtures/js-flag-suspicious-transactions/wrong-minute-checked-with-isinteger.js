// Wrong: checks the minute with Number and Number.isInteger after ruling out an empty field, so 1e3, 0x1F and 1.0 pass as minutes.
// Fails: puts a line whose minute is not a whole number of 0 or more, or whose amount is not plain digits, in malformed
const WINDOW_MINUTES = 60;
const AMOUNT = /^\d+(\.\d+)?$/;

function parseLine(text, line) {
  const fields = text.split(',').map((field) => field.trim());
  if (fields.length !== 4) {
    return null;
  }
  const [name, minute, amount, location] = fields;
  const minuteValue = Number(minute);
  if (
    name === '' ||
    location === '' ||
    minute === '' ||
    !Number.isInteger(minuteValue) ||
    minuteValue < 0 ||
    !AMOUNT.test(amount)
  ) {
    return null;
  }
  return { line, name, minute: minuteValue, amount: Number(amount), location };
}

export default function flagSuspicious(log, limit = 1000) {
  if (typeof log !== 'string') {
    throw new TypeError('flagSuspicious expects the log as a string');
  }
  if (typeof limit !== 'number' || !Number.isFinite(limit)) {
    throw new TypeError('flagSuspicious expects the limit as a finite number');
  }
  const transactions = [];
  const malformed = [];
  log.split(/\r?\n/).forEach((text, index) => {
    if (text.trim() === '') {
      return;
    }
    const transaction = parseLine(text, index + 1);
    if (transaction === null) {
      malformed.push({ line: index + 1, text });
    } else {
      transactions.push(transaction);
    }
  });

  const byName = new Map();
  for (const transaction of transactions) {
    const own = byName.get(transaction.name);
    if (own === undefined) {
      byName.set(transaction.name, [transaction]);
    } else {
      own.push(transaction);
    }
  }
  const elsewhere = new Set();
  for (const own of byName.values()) {
    for (let i = 0; i < own.length; i++) {
      for (let j = i + 1; j < own.length; j++) {
        const a = own[i];
        const b = own[j];
        if (a.location !== b.location && Math.abs(a.minute - b.minute) <= WINDOW_MINUTES) {
          elsewhere.add(a);
          elsewhere.add(b);
        }
      }
    }
  }

  const flagged = [];
  for (const transaction of transactions) {
    const reasons = [];
    if (transaction.amount > limit) {
      reasons.push('amount');
    }
    if (elsewhere.has(transaction)) {
      reasons.push('location');
    }
    if (reasons.length > 0) {
      flagged.push({ ...transaction, reasons });
    }
  }
  return { flagged, malformed };
}