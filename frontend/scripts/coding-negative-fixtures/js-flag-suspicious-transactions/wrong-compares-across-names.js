// Wrong: compares transactions of different names as if they were one person.
// Fails: flags an amount over the limit, and not an amount equal to it
// Fails: uses the limit passed in, 1000 by default
// Fails: flags both transactions when one person is in two places within 60 minutes
// Fails: flags transactions exactly 60 minutes apart, and not 61
// Fails: never flags transactions in the same location, however close in time
// Fails: matches names and locations exactly, case included
// Fails: keeps input order and lists a line that breaks both rules once, with both reasons
// Fails: flags every copy of a repeated line on its own
// Fails: agrees with flags known by construction on a generated log
const WINDOW_MINUTES = 60;
const WHOLE_NUMBER = /^\d+$/;
const AMOUNT = /^\d+(\.\d+)?$/;

// Returns the transaction on a line, or null when the line is malformed.
function parseLine(text, line) {
  const fields = text.split(',').map((field) => field.trim());
  if (fields.length !== 4) {
    return null;
  }
  const [name, minute, amount, location] = fields;
  // Number('') is 0 and Number('0x1F') is 31, so the numbers must match a pattern first.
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
    // Blank lines are skipped, but they still count for line numbers.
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

  // Only one person's transactions can conflict, so compare within each name.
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
  for (const own of [transactions]) {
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

  // Walk the input order once, so each line appears once with every reason it has.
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
