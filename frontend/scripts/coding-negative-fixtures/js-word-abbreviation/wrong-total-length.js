// Wrong: writes the word's total length between the letters, e8t instead of e6t.
// Fails: abbreviates a word of four or more letters
// Fails: abbreviates every word in a text and keeps the separators
// Fails: preserves case and matches case-sensitively
// Fails: counts letters by code point, so accented letters and other scripts count once
// Fails: round-trips abbreviateWord through matchesAbbreviation
// Fails: handles one hundred thousand characters in every function
// Fails: agrees with generated texts and with every abbreviation of short words
const LETTER = /^\p{L}$/u;

function assertString(value, name) {
  if (typeof value !== 'string') {
    throw new TypeError(`${name} expects a string`);
  }
}

function abbreviateLetters(letters) {
  if (letters.length < 4) {
    return letters.join('');
  }
  return letters[0] + letters.length + letters[letters.length - 1];
}

function abbreviateWord(word) {
  assertString(word, 'abbreviateWord');
  const letters = Array.from(word);
  if (letters.length === 0 || !letters.every((char) => LETTER.test(char))) {
    throw new TypeError('abbreviateWord expects a word made of letters only');
  }
  return abbreviateLetters(letters);
}

function abbreviateText(text) {
  assertString(text, 'abbreviateText');
  const chars = Array.from(text);
  let out = '';
  let i = 0;
  while (i < chars.length) {
    if (LETTER.test(chars[i])) {
      let j = i;
      while (j < chars.length && LETTER.test(chars[j])) {
        j++;
      }
      out += abbreviateLetters(chars.slice(i, j));
      i = j;
    } else {
      out += chars[i];
      i++;
    }
  }
  return out;
}

function matchesAbbreviation(word, abbreviation) {
  assertString(word, 'matchesAbbreviation');
  assertString(abbreviation, 'matchesAbbreviation');
  const letters = Array.from(word);
  const pattern = Array.from(abbreviation);
  let i = 0;
  let j = 0;
  while (j < pattern.length) {
    if (pattern[j] >= '0' && pattern[j] <= '9') {
      if (pattern[j] === '0') {
        return false;
      }
      let count = 0;
      while (j < pattern.length && pattern[j] >= '0' && pattern[j] <= '9') {
        count = count * 10 + Number(pattern[j]);
        j++;
      }
      i += count;
      if (i > letters.length) {
        return false;
      }
    } else {
      if (i >= letters.length || letters[i] !== pattern[j]) {
        return false;
      }
      i++;
      j++;
    }
  }
  return i === letters.length;
}

const abbreviation = { abbreviateWord, abbreviateText, matchesAbbreviation };
export default abbreviation;
