// Wrong: joins tens and ones with a space instead of a hyphen, so 23 becomes twenty three.
// Fails: writes numbers below one hundred in words
// Fails: joins the hundreds to the rest of a group with and
// Fails: names thousands, millions and billions
// Fails: puts and before a last group below one hundred
// Fails: spells every number below one thousand and generated numbers up to the billions
function assertRomanNumber(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 3999) {
    throw new TypeError('toRoman expects an integer from 1 to 3999');
  }
}

function assertWordsNumber(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n > 999999999999) {
    throw new TypeError('toEnglishWords expects an integer from 0 to 999,999,999,999');
  }
}

function assertText(text) {
  if (typeof text !== 'string') {
    throw new TypeError('fromRoman expects a string');
  }
}

const SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven',
  'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
const PAIRS = [
  [1000, 'M'],
  [900, 'CM'],
  [500, 'D'],
  [400, 'CD'],
  [100, 'C'],
  [90, 'XC'],
  [50, 'L'],
  [40, 'XL'],
  [10, 'X'],
  [9, 'IX'],
  [5, 'V'],
  [4, 'IV'],
  [1, 'I'],
];
const VALUES = new Map([['I', 1], ['V', 5], ['X', 10], ['L', 50], ['C', 100], ['D', 500], ['M', 1000]]);
const SCALES = ['', ' thousand', ' million', ' billion'];

function toRoman(n) {
  assertRomanNumber(n);
  let rest = n;
  let numeral = '';
  for (const [value, symbol] of PAIRS) {
    while (rest >= value) {
      numeral += symbol;
      rest -= value;
    }
  }
  return numeral;
}

function fromRoman(text) {
  assertText(text);
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    const value = VALUES.get(text[i]);
    if (value === undefined) {
      throw new TypeError('fromRoman expects only the letters I, V, X, L, C, D and M');
    }
    const next = VALUES.get(text[i + 1]) ?? 0;
    total += value < next ? -value : value;
  }
  if (total < 1 || total > 3999 || toRoman(total) !== text) {
    throw new TypeError('fromRoman expects a numeral in standard form');
  }
  return total;
}

function underHundred(n) {
  if (n < 20) {
    return SMALL[n];
  }
  const ones = n % 10;
  return ones === 0 ? TENS[Math.floor(n / 10)] : `${TENS[Math.floor(n / 10)]} ${SMALL[ones]}`;
}

function underThousand(n) {
  const hundreds = Math.floor(n / 100);
  const rest = n % 100;
  if (hundreds === 0) {
    return underHundred(rest);
  }
  const head = `${SMALL[hundreds]} hundred`;
  return rest === 0 ? head : `${head} and ${underHundred(rest)}`;
}

function toEnglishWords(n) {
  assertWordsNumber(n);
  if (n === 0) {
    return 'zero';
  }
  const parts = [];
  let rest = n;
  for (let scale = 0; rest > 0; scale++) {
    const group = rest % 1000;
    if (group > 0) {
      parts.unshift(underThousand(group) + SCALES[scale]);
    }
    rest = Math.floor(rest / 1000);
  }
  const last = n % 1000;
  if (n >= 1000 && last > 0 && last < 100) {
    parts[parts.length - 1] = `and ${parts[parts.length - 1]}`;
  }
  return parts.join(' ');
}

const numerals = { toRoman, fromRoman, toEnglishWords };
export default numerals;
