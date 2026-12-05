// Wrong: always takes the longest dictionary word that matches at the current position, so 'aaab' with ['aa', 'aaa', 'ab'] is declared unbreakable.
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
  const pieces = [];
  let start = 0;
  while (start < text.length) {
    let taken = null;
    for (let end = text.length; end > start; end--) {
      if (dictionary.has(text.slice(start, end))) {
        taken = text.slice(start, end);
        break;
      }
    }
    if (taken === null) {
      return null;
    }
    pieces.push(taken);
    start += taken.length;
  }
  return pieces;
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
