// Wrong: at each position tries only the longest and the shortest matching word, so 'abcd' with ['a', 'ab', 'abc', 'cd'] misses the middle word and is declared unbreakable.
// Fails: says whether the text can be split into dictionary words
// Fails: inserts spaces between the words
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
  const failed = new Set();
  const pieces = [];
  const search = (start) => {
    if (start === text.length) {
      return true;
    }
    if (failed.has(start)) {
      return false;
    }
    const ends = [];
    const limit = Math.min(text.length, start + longest);
    for (let end = start + 1; end <= limit; end++) {
      if (dictionary.has(text.slice(start, end))) {
        ends.push(end);
      }
    }
    const tries = ends.length > 1 ? [ends[ends.length - 1], ends[0]] : ends;
    for (const end of tries) {
      pieces.push(text.slice(start, end));
      if (search(end)) {
        return true;
      }
      pieces.pop();
    }
    failed.add(start);
    return false;
  };
  return search(0) ? pieces : null;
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
