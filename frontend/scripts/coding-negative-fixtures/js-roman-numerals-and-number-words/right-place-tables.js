// Right: one table of forms per place for both Roman directions, and recursion on the part above each scale word.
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
const THOUSANDS = ['', 'M', 'MM', 'MMM'];
const HUNDREDS = ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'];
const TEN_DIGITS = ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'];
const ONE_DIGITS = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'];
const PLACES = [
  [THOUSANDS, 1000],
  [HUNDREDS, 100],
  [TEN_DIGITS, 10],
  [ONE_DIGITS, 1],
];
const SCALES = [
  [1000000000, 'billion'],
  [1000000, 'million'],
  [1000, 'thousand'],
  [100, 'hundred'],
];

function toRoman(n) {
  assertRomanNumber(n);
  return PLACES.map(([forms, size]) => forms[Math.floor(n / size) % 10]).join('');
}

function fromRoman(text) {
  assertText(text);
  let at = 0;
  let total = 0;
  for (const [forms, size] of PLACES) {
    let digit = 0;
    for (let candidate = 1; candidate < forms.length; candidate++) {
      if (forms[candidate].length > forms[digit].length && text.startsWith(forms[candidate], at)) {
        digit = candidate;
      }
    }
    at += forms[digit].length;
    total += digit * size;
  }
  if (total === 0 || at !== text.length) {
    throw new TypeError('fromRoman expects a numeral in standard form');
  }
  return total;
}

function spell(n) {
  for (const [size, word] of SCALES) {
    if (n >= size) {
      const head = `${spell(Math.floor(n / size))} ${word}`;
      const rest = n % size;
      if (rest === 0) {
        return head;
      }
      return rest < 100 ? `${head} and ${spell(rest)}` : `${head} ${spell(rest)}`;
    }
  }
  if (n < 20) {
    return SMALL[n];
  }
  const ones = n % 10;
  return ones === 0 ? TENS[Math.floor(n / 10)] : `${TENS[Math.floor(n / 10)]}-${SMALL[ones]}`;
}

function toEnglishWords(n) {
  assertWordsNumber(n);
  return spell(n);
}

const numerals = { toRoman, fromRoman, toEnglishWords };
export default numerals;
