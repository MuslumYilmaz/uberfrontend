// Wrong: compares names and locations without case, so ana and Ana count as one person and Oslo and oslo as one place.
// Fails: matches names and locations exactly, case included
const WINDOW_MINUTES = 60;
const WHOLE_NUMBER = /^\d+$/;
const AMOUNT = /^\d+(\.\d+)?$/;

function parseLine(text, line) {
  const fields = text.split(',').map((field) => field.trim());
  if (fields.length !== 4) {
    return null;
  }
  const [name, minute, amount, location] = fields;
  if (name === '' || location === '' || !WHOLE_NUMBER.test(minute) || !AMOUNT.test(amount)) {
    return null;
  }
  return { line, name, minute: Number(minute), amount: Number(amount), location };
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
    const key = transaction.name.toLowerCase();
    const own = byName.get(key);
    if (own === undefined) {
      byName.set(key, [transaction]);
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
        if (
          a.location.toLowerCase() !== b.location.toLowerCase() &&
          Math.abs(a.minute - b.minute) <= WINDOW_MINUTES
        ) {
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