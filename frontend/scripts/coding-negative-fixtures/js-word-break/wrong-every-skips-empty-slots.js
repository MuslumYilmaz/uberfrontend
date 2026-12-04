// Wrong: checks the dictionary with every(), which skips empty slots, so ['a', , 'b'] is accepted instead of throwing a TypeError.
// Fails: throws a TypeError for a non-string text or a bad dictionary
function assertInput(text, words, name) {
  if (typeof text !== 'string') {
    throw new TypeError(`${name} expects the text to be a string`);
  }
  if (!Array.isArray(words)) {
    throw new TypeError(`${name} expects an array of dictionary words`);
  }
  if (!words.every((word) => typeof word === 'string' && word.length > 0)) {
    throw new TypeError(`${name} expects every dictionary word to be a non-empty string`);
  }
}

function segment(text, words) {
  const memo = new Map();
  const splitFrom = (start) => {
    if (start === text.length) {
      return [];
    }
    if (memo.has(start)) {
      return memo.get(start);
    }
    let result = null;
    for (const word of words) {
      if (text.startsWith(word, start)) {
        const rest = splitFrom(start + word.length);
        if (rest !== null) {
          result = [word, ...rest];
          break;
        }
      }
    }
    memo.set(start, result);
    return result;
  };
  return splitFrom(0);
}

function canBreak(text, words) {
  assertInput(text, words, 'canBreak');
  return segment(text, words) !== null;
}

function insertSpaces(text, words) {
  assertInput(text, words, 'insertSpaces');
  const pieces = segment(text, words);
  return pieces === null ? '' : pieces.join(' ');
}

const wordBreak = { canBreak, insertSpaces };
export default wordBreak;
