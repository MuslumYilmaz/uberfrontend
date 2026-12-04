// Wrong: insertSpaces matches words regardless of case and then prints the original letters, so 'Hello' splits with the word 'hello'.
// Fails: is case-sensitive and ignores duplicate dictionary entries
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
  const reachable = new Array(text.length + 1).fill(false);
  const wordEndingAt = new Array(text.length + 1).fill(null);
  reachable[0] = true;
  for (let end = 1; end <= text.length; end++) {
    for (let start = Math.max(0, end - longest); start < end; start++) {
      if (reachable[start] && dictionary.has(text.slice(start, end))) {
        reachable[end] = true;
        wordEndingAt[end] = text.slice(start, end);
        break;
      }
    }
  }
  if (!reachable[text.length]) {
    return null;
  }
  const pieces = [];
  for (let end = text.length; end > 0; end -= wordEndingAt[end].length) {
    pieces.push(wordEndingAt[end]);
  }
  return pieces.reverse();
}

function canBreak(text, words) {
  assertInput(text, words, 'canBreak');
  return segment(text, words) !== null;
}

function insertSpaces(text, words) {
  assertInput(text, words, 'insertSpaces');
  const pieces = segment(text.toLowerCase(), words.map((word) => word.toLowerCase()));
  if (pieces === null) {
    return '';
  }
  let at = 0;
  return pieces.map((piece) => {
    const original = text.slice(at, at + piece.length);
    at += piece.length;
    return original;
  }).join(' ');
}

const wordBreak = { canBreak, insertSpaces };
export default wordBreak;
