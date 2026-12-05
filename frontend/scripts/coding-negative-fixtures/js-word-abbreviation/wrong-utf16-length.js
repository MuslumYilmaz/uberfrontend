// Wrong: finds words with a Unicode letter test but measures them with length and indexing, which count UTF-16 units, so a letter outside the Basic Multilingual Plane counts twice.
// Fails: counts letters by code point, so accented letters and other scripts count once
const LETTER = /^\p{L}$/u;

function assertString(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(`${name} expects a string`);
  }
}

function abbreviateText(text) {
  assertString(text, 'abbreviateText');
  return text.replace(/\p{L}{4,}/gu, (word) => {
    return word[0] + (word.length - 2) + word[word.length - 1];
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
  const escape = (char) => char.replace(/[\\^$.*+?()[\]{}|]/g, (c) => '\\' + c);
  let pattern = '^';
  for (const part of abbreviation.match(/[0-9]+|[^0-9]/gu) ?? []) {
    pattern += /^[0-9]+$/.test(part) ? `.{${part}}` : escape(part);
  }
  return new RegExp(pattern + '$', 's').test(word);
}

const abbreviation = { abbreviateWord, abbreviateText, matchesAbbreviation };
export default abbreviation;
