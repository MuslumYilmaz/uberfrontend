// Wrong: keeps the dictionary in a plain object and looks words up with === true, so assigning the word '__proto__' does nothing and that word is never found.
// Fails: handles unusual dictionary words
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
  const known = {};
  let longest = 0;
  for (const word of words) {
    known[word] = true;
    longest = Math.max(longest, word.length);
  }
  const dictionary = { has: (piece) => known[piece] === true };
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
  const pieces = segment(text, words);
  return pieces === null ? '' : pieces.join(' ');
}

const wordBreak = { canBreak, insertSpaces };
export default wordBreak;
