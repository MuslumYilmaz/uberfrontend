// Wrong: lists a line whose amount Number accepts, such as 0x1F, as malformed but still uses it as the other side of a location conflict.
// Fails: skips blank lines but counts them, and leaves malformed lines out of the rules
const WINDOW_MINUTES = 60;
const WHOLE_NUMBER = /^\d+$/;
const AMOUNT = /^\d+(\.\d+)?$/;

function parseLine(text, line) {
  const none = { transaction: null, partner: null };
  const fields = text.split(',').map((field) => field.trim());
  if (fields.length !== 4) {
    return none;
  }
  const [name, minute, amount, location] = fields;
  if (name === '' || location === '' || !WHOLE_NUMBER.test(minute) || amount === '') {
    return none;
  }
  const amountValue = Number(amount);
  if (!Number.isFinite(amountValue)) {
    return none;
  }
  const candidate = { line, name, minute: Number(minute), amount: amountValue, location };
  return { transaction: AMOUNT.test(amount) ? candidate : null, partner: candidate };
}

export default function flagSuspicious(log, limit = 1000) {
  if (typeof log !== 'string') {
    throw new TypeError('flagSuspicious expects the log as a string');
  }
  if (typeof limit !== 'number' || !Number.isFinite(limit)) {
    throw new TypeError('flagSuspicious expects the limit as a finite number');
  }
  const transactions = [];
  const partners = [];
  const malformed = [];
  log.split(/\r?\n/).forEach((text, index) => {
    if (text.trim() === '') {
      return;
    }
    const { transaction, partner } = parseLine(text, index + 1);
    if (partner !== null) {
      partners.push(partner);
    }
    if (transaction === null) {
      malformed.push({ line: index + 1, text });
    } else {
      transactions.push(transaction);
    }
  });

  const byName = new Map();
  for (const partner of partners) {
    const own = byName.get(partner.name);
    if (own === undefined) {
      byName.set(partner.name, [partner]);
    } else {
      own.push(partner);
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