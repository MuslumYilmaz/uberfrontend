// Right: split the text on letter runs with a capturing group so words and separators alternate, then map the words.
const LETTER = /^\p{L}$/u;

function assertString(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(`${name} expects a string`);
  }
}

function shorten(word) {
  const letters = Array.from(word);
  return letters.length < 4 ? word : letters[0] + (letters.length - 2) + letters[letters.length - 1];
}

function abbreviateWord(word) {
  assertString(word, 'abbreviateWord');
  if (word.length === 0 || !/^\p{L}+$/u.test(word)) {
    throw new TypeError('abbreviateWord expects a word made of letters only');
  }
  return shorten(word);
}

function abbreviateText(text) {
  assertString(text, 'abbreviateText');
  return text.split(/(\p{L}+)/u).map((part, index) => (index % 2 === 1 ? shorten(part) : part)).join('');
}

function matchesAbbreviation(word, abbreviation) {
  assertString(word, 'matchesAbbreviation');
  assertString(abbreviation, 'matchesAbbreviation');
  const letters = Array.from(word);
  const parts = abbreviation.match(/[0-9]+|[^0-9]/gu) ?? [];
  let i = 0;
  for (const part of parts) {
    if (/^[0-9]+$/.test(part)) {
      if (part[0] === '0') {
        return false;
      }
      i += Number(part);
      if (i > letters.length) {
        return false;
      }
    } else {
      if (letters[i] !== part) {
        return false;
      }
      i++;
    }
  }
  return i === letters.length;
}

export default { abbreviateWord, abbreviateText, matchesAbbreviation };
