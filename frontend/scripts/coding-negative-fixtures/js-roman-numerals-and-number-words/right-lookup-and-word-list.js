// Right: the digits of String(n) index per-place tables, fromRoman looks the text up among every standard numeral built on first use, and the words are collected in a list.
const FORMS = [
  ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX'],
  ['', 'X', 'XX', 'XXX', 'XL', 'L', 'LX', 'LXX', 'LXXX', 'XC'],
  ['', 'C', 'CC', 'CCC', 'CD', 'D', 'DC', 'DCC', 'DCCC', 'CM'],
  ['', 'M', 'MM', 'MMM'],
];
const UNDER_TWENTY = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
const TENS_WORDS = ',,twenty,thirty,forty,fifty,sixty,seventy,eighty,ninety'.split(',');
const SCALE_WORDS = ['', 'thousand', 'million', 'billion'];
let lookup = null;

function toRoman(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 1 || n > 3999) {
    throw new TypeError('toRoman expects an integer from 1 to 3999');
  }
  const digits = String(n).split('').reverse();
  return digits.map((digit, place) => FORMS[place][Number(digit)]).reverse().join('');
}

function fromRoman(text) {
  if (typeof text !== 'string') {
    throw new TypeError('fromRoman expects a string');
  }
  if (lookup === null) {
    lookup = new Map();
    for (let n = 1; n <= 3999; n++) {
      lookup.set(toRoman(n), n);
    }
  }
  const value = lookup.get(text);
  if (value === undefined) {
    throw new TypeError('fromRoman expects a numeral in standard form');
  }
  return value;
}

function sayGroup(n) {
  const words = [];
  if (n >= 100) {
    words.push(UNDER_TWENTY[Math.floor(n / 100)], 'hundred');
    if (n % 100 > 0) {
      words.push('and');
    }
  }
  const rest = n % 100;
  if (rest >= 20) {
    words.push(rest % 10 === 0 ? TENS_WORDS[rest / 10] : `${TENS_WORDS[Math.floor(rest / 10)]}-${UNDER_TWENTY[rest % 10]}`);
  } else if (rest > 0) {
    words.push(UNDER_TWENTY[rest]);
  }
  return words.join(' ');
}

function toEnglishWords(n) {
  if (typeof n !== 'number' || !Number.isInteger(n) || n < 0 || n >= 1e12) {
    throw new TypeError('toEnglishWords expects an integer from 0 to 999,999,999,999');
  }
  if (n === 0) {
    return 'zero';
  }
  const groups = [];
  for (let rest = n; rest > 0; rest = Math.floor(rest / 1000)) {
    groups.push(rest % 1000);
  }
  const words = [];
  for (let scale = groups.length - 1; scale >= 0; scale--) {
    const group = groups[scale];
    if (group === 0) {
      continue;
    }
    if (scale === 0 && words.length > 0 && group < 100) {
      words.push('and');
    }
    words.push(sayGroup(group));
    if (SCALE_WORDS[scale]) {
      words.push(SCALE_WORDS[scale]);
    }
  }
  return words.join(' ');
}

export default { toRoman, fromRoman, toEnglishWords };
