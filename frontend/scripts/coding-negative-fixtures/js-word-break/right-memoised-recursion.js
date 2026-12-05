// Right: memoised recursion from the start of the text.
function assertInput(text, words, name) {
  if (typeof text !== 'string') {
    throw new TypeError(`${name} expects the text to be a string`);
  }
  if (!Array.isArray(words)) {
    throw new TypeError(`${name} expects an array of dictionary words`);
  }
  for (const word of words) {
    if (typeof word !== 'string' || word.length === 0) {
      throw new TypeError(`${name} expects every dictionary word to be a non-empty string`);
    }
  }
}

function segment(text, words) {
  const dictionary = new Set(words);
  let longest = 0;
  for (const word of dictionary) {
    longest = Math.max(longest, word.length);
  }
  const memo = new Map();
  const splitFrom = (start) => {
    if (start === text.length) {
      return [];
    }
    if (memo.has(start)) {
      return memo.get(start);
    }
    let result = null;
    const limit = Math.min(text.length, start + longest);
    for (let end = start + 1; end <= limit; end++) {
      const word = text.slice(start, end);
      if (dictionary.has(word)) {
        const rest = splitFrom(end);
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
