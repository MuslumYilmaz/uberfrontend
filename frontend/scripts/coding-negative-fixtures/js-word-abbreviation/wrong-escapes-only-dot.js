// Wrong: compiles the abbreviation into a regular expression but escapes only the dot, so a*b fails to match itself and a(b throws.
// Fails: checks whether an abbreviation stands for a word
const LETTER = /^\p{L}$/u;

function assertString(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(`${name} expects a string`);
  }
}

function abbreviateText(text) {
  assertString(text, 'abbreviateText');
  return text.replace(/\p{L}{4,}/gu, (word) => {
    const letters = Array.from(word);
    return letters[0] + (letters.length - 2) + letters[letters.length - 1];
  });
}

function abbreviateWord(word) {
  assertString(word, 'abbreviateWord');
  if (!/^\p{L}+$/u.test(word)) {
    throw new TypeError('abbreviateWord expects a word made of letters only');
  }
  return abbreviateText(word);
}

function matchesAbbreviation(word, abbreviation) {
  assertString(word, 'matchesAbbreviation');
  assertString(abbreviation, 'matchesAbbreviation');
  if (/(?:^|[^0-9])0/.test(abbreviation)) {
    return false;
  }
  const escape = (char) => (char === '.' ? '\\.' : char);
  let pattern = '^';
  for (const part of abbreviation.match(/[0-9]+|[^0-9]/gu) ?? []) {
    pattern += /^[0-9]+$/.test(part) ? `.{${part}}` : escape(part);
  }
  return new RegExp(pattern + '$', 'su').test(word);
}

const abbreviation = { abbreviateWord, abbreviateText, matchesAbbreviation };
export default abbreviation;
