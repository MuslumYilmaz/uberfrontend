// Right: a table of rules, each with the codes that make it moot, walked in the stated order.
// Each rule names the code it reports, a check that must hold, and the codes that make it moot when they fail.
const DOUBLED = [0, 2, 4, 6, 8, 1, 3, 5, 7, 9];

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isCalendarDate(text) {
  if (typeof text !== 'string' || !/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(text)) {
    return false;
  }
  const [year, month, day] = text.split('-').map(Number);
  const probe = new Date(0);
  probe.setUTCFullYear(year, month - 1, day);
  return probe.getUTCFullYear() === year && probe.getUTCMonth() === month - 1 && probe.getUTCDate() === day;
}

function luhnSum(digits) {
  let sum = 0;
  let doubled = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    const digit = Number(digits[i]);
    sum += doubled ? DOUBLED[digit] : digit;
    doubled = !doubled;
  }
  return sum;
}

const cents = (amount) => Math.round(amount * 100);

function centsSpentOn(date, history) {
  let total = 0;
  for (const earlier of history) {
    if (earlier.date === date) {
      total += cents(earlier.amount);
    }
  }
  return total;
}

const CARD_RULES = [
  { code: 'number-format', holds: (card) => typeof card.number === 'string' && /^[0-9]+$/.test(card.number) },
  { code: 'number-length', unless: ['number-format'], holds: (card) => card.number.length === 16 },
  { code: 'number-prefix', unless: ['number-format'], holds: (card) => /^(4|5[1-5])/.test(card.number) },
  { code: 'number-checksum', unless: ['number-format'], holds: (card) => luhnSum(card.number) % 10 === 0 },
  { code: 'expiry-format', holds: (card) => typeof card.expires === 'string' && /^[0-9]{4}-(0[1-9]|1[0-2])$/.test(card.expires) },
  { code: 'expired', unless: ['expiry-format'], holds: (card, date) => card.expires >= date.slice(0, 7) },
  { code: 'card-not-active', holds: (card) => card.status === 'active' },
];

const TRANSACTION_RULES = [
  { code: 'amount-invalid', holds: (t) => typeof t.amount === 'number' && Number.isFinite(t.amount) && t.amount > 0 },
  { code: 'amount-precision', unless: ['amount-invalid'], holds: (t) => Number(t.amount.toFixed(2)) === t.amount },
  { code: 'currency-mismatch', holds: (t, card) => t.currency === card.currency },
  { code: 'merchant-not-allowed', holds: (t, card) => typeof card.lockedMerchant !== 'string' || t.merchant === card.lockedMerchant },
  {
    code: 'over-transaction-limit',
    unless: ['amount-invalid', 'amount-precision'],
    holds: (t, card) => cents(t.amount) <= cents(card.perTransactionLimit),
  },
  {
    code: 'over-daily-limit',
    unless: ['amount-invalid', 'amount-precision'],
    holds: (t, card, history) => centsSpentOn(t.date, history) + cents(t.amount) <= cents(card.dailyLimit),
  },
];

function brokenRules(rules, ...args) {
  const broken = [];
  for (const rule of rules) {
    if (rule.unless && rule.unless.some((code) => broken.includes(code))) {
      continue;
    }
    if (!rule.holds(...args)) {
      broken.push(rule.code);
    }
  }
  return broken;
}

function validateCard(card, date) {
  if (!isObject(card) || !isCalendarDate(date)) {
    throw new TypeError('validateCard expects a card object and a real date written YYYY-MM-DD');
  }
  return brokenRules(CARD_RULES, card, date);
}

function validateTransaction(transaction, card, history) {
  if (!isObject(transaction) || !isObject(card) || !Array.isArray(history) || !isCalendarDate(transaction.date)) {
    throw new TypeError('validateTransaction expects a transaction with a real date, a card and an array of earlier transactions');
  }
  return [...brokenRules(CARD_RULES, card, transaction.date), ...brokenRules(TRANSACTION_RULES, transaction, card, history)];
}

const cardValidation = { validateCard, validateTransaction };
export default cardValidation;
