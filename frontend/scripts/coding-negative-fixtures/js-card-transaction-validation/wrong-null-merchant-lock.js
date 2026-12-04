// Wrong: compares the merchant with lockedMerchant even when it is null, so every unlocked card rejects every merchant.
// Fails: accepts a valid card and a valid transaction with no reasons
// Fails: checks that the amount is a positive number with at most two decimals
// Fails: checks the currency and the merchant lock
// Fails: applies the per-transaction and daily limits, with a total equal to a limit passing
// Fails: adds up the same day of history in whole cents
// Fails: checks the card against the transaction date and lists every reason in the stated order
// Fails: checks a transaction against a history of 200,000 earlier transactions
// Fails: returns new arrays and leaves its arguments unchanged, frozen ones included
// Fails: throws a TypeError for arguments it cannot read
const DATE = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;
const EXPIRY = /^[0-9]{4}-(0[1-9]|1[0-2])$/;

function isObject(value) {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertDate(date, name) {
  const match = typeof date === 'string' ? DATE.exec(date) : null;
  if (match === null) {
    throw new TypeError(`${name} expects a date written YYYY-MM-DD`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const lengths = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (month < 1 || month > 12 || day < 1 || day > lengths[month - 1]) {
    throw new TypeError(`${name} expects a real calendar date`);
  }
}

function passesLuhn(digits) {
  let sum = 0;
  for (let i = 0; i < digits.length; i++) {
    let digit = digits.charCodeAt(digits.length - 1 - i) - 48;
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
  }
  return sum % 10 === 0;
}

const toCents = (amount) => Math.round(amount * 100);

function cardReasons(card, date) {
  const reasons = [];
  const { number, expires, status } = card;
  if (typeof number !== 'string' || !/^[0-9]+$/.test(number)) {
    reasons.push('number-format');
  } else {
    if (number.length !== 16) {
      reasons.push('number-length');
    }
    if (!/^(4|5[1-5])/.test(number)) {
      reasons.push('number-prefix');
    }
    if (!passesLuhn(number)) {
      reasons.push('number-checksum');
    }
  }
  if (typeof expires !== 'string' || !EXPIRY.test(expires)) {
    reasons.push('expiry-format');
  } else if (expires < date.slice(0, 7)) {
    reasons.push('expired');
  }
  if (status !== 'active') {
    reasons.push('card-not-active');
  }
  return reasons;
}

function validateCard(card, date) {
  if (!isObject(card)) {
    throw new TypeError('validateCard expects a card object');
  }
  assertDate(date, 'validateCard');
  return cardReasons(card, date);
}

function validateTransaction(transaction, card, history) {
  if (!isObject(transaction) || !isObject(card)) {
    throw new TypeError('validateTransaction expects a transaction object and a card object');
  }
  if (!Array.isArray(history)) {
    throw new TypeError('validateTransaction expects an array of earlier transactions');
  }
  assertDate(transaction.date, 'validateTransaction');
  const reasons = cardReasons(card, transaction.date);
  const { amount } = transaction;
  let amountUsable = false;
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    reasons.push('amount-invalid');
  } else if (Math.round(amount * 100) / 100 !== amount) {
    reasons.push('amount-precision');
  } else {
    amountUsable = true;
  }
  if (transaction.currency !== card.currency) {
    reasons.push('currency-mismatch');
  }
  if ('lockedMerchant' in card && transaction.merchant !== card.lockedMerchant) {
    reasons.push('merchant-not-allowed');
  }
  if (amountUsable) {
    const cents = toCents(amount);
    if (cents > toCents(card.perTransactionLimit)) {
      reasons.push('over-transaction-limit');
    }
    let spentToday = cents;
    for (const earlier of history) {
      if (earlier.date === transaction.date) {
        spentToday += toCents(earlier.amount);
      }
    }
    if (spentToday > toCents(card.dailyLimit)) {
      reasons.push('over-daily-limit');
    }
  }
  return reasons;
}

const cardValidation = { validateCard, validateTransaction };
export default cardValidation;
