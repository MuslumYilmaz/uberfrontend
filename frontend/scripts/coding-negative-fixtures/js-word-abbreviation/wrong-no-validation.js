// Wrong: skips the input checks, so a number or a word with a hyphen is processed instead of throwing a TypeError.
// Fails: throws a TypeError for a non-string or a word with non-letters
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
  return letters[0] + (letters.length - 2) + letters[letters.length - 1];
}

function abbreviateWord(word) {
  const letters = Array.from(String(word ?? ''));
  return abbreviateLetters(letters);
}

function abbreviateText(text) {
  text = String(text ?? '');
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
  word = String(word ?? '');
  abbreviation = String(abbreviation ?? '');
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
