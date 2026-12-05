// Wrong: reads one token per recursive call, so an abbreviation of twenty thousand letters overflows the call stack.
// Fails: handles one hundred thousand characters in every function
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
  const walk = (i, j) => {
    if (j === pattern.length) {
      return i === letters.length;
    }
    if (pattern[j] >= '0' && pattern[j] <= '9') {
      if (pattern[j] === '0') {
        return false;
      }
      let count = 0;
      while (j < pattern.length && pattern[j] >= '0' && pattern[j] <= '9') {
        count = count * 10 + Number(pattern[j]);
        j++;
      }
      return i + count <= letters.length && walk(i + count, j);
    }
    return i < letters.length && letters[i] === pattern[j] && walk(i + 1, j + 1);
  };
  return walk(0, 0);
}

const abbreviation = { abbreviateWord, abbreviateText, matchesAbbreviation };
export default abbreviation;
