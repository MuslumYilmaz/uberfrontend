// Right: a sliding 60-minute window over each person's sorted transactions.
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
  for (const own of byName.values()) {
    const sorted = [...own].sort((a, b) => a.minute - b.minute);
    // Counts per location of the transactions within 60 minutes of the current one, itself included.
    const inWindow = new Map();
    let start = 0;
    let end = 0;
    for (const transaction of sorted) {
      while (end < sorted.length && sorted[end].minute <= transaction.minute + WINDOW_MINUTES) {
        const { location } = sorted[end];
        inWindow.set(location, (inWindow.get(location) ?? 0) + 1);
        end += 1;
      }
      while (sorted[start].minute < transaction.minute - WINDOW_MINUTES) {
        const { location } = sorted[start];
        const count = inWindow.get(location) - 1;
        if (count === 0) {
          inWindow.delete(location);
        } else {
          inWindow.set(location, count);
        }
        start += 1;
      }
      // The window holds this transaction's own location, so a second one means another place within 60 minutes.
      if (inWindow.size > 1) {
        elsewhere.add(transaction);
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
