// Wrong: escapes only . * + ( ) when building the pattern, so a text with ? [ { | ^ $ or a backslash breaks the pattern.
// Fails: is case-sensitive and counts spaces, digits, punctuation and line breaks as characters
function assertText(text, name) {
  if (typeof text !== 'string') {
    throw new TypeError(`${name} expects a string`);
  }
}

function assertWords(words) {
  if (!Array.isArray(words)) {
    throw new TypeError('wordsByDroppingRepeats expects an array of dictionary words');
  }
  for (const word of words) {
    if (typeof word !== 'string' || word.length === 0) {
      throw new TypeError('wordsByDroppingRepeats expects every dictionary word to be a non-empty string');
    }
  }
}

function findRuns(text) {
  assertText(text, 'findRuns');
  const result = [];
  for (const match of text.matchAll(/(.)\1+/gs)) {
    result.push([match.index, match.index + match[0].length - 1]);
  }
  return result;
}

function wordsByDroppingRepeats(text, words) {
  assertText(text, 'wordsByDroppingRepeats');
  assertWords(words);
  const escape = (char) => char.replace(/[.*+()]/g, (c) => '\\' + c);
  let pattern = '^';
  for (const match of text.matchAll(/(.)\1*/gs)) {
    pattern += match[0].length === 1 ? escape(match[1]) : `${escape(match[1])}{1,${match[0].length}}`;
  }
  const shape = new RegExp(pattern + '$', 's');
  const matches = [];
  for (const word of new Set(words)) {
    if (word.length < text.length && shape.test(word)) {
      matches.push(word);
    }
  }
  return matches;
}

const repeats = { findRuns, wordsByDroppingRepeats };
export default repeats;
