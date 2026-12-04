// Wrong: removes a dictionary word once it has been used, so a text that repeats a word is declared unbreakable.
// Fails: says whether the text can be split into dictionary words
// Fails: inserts spaces between the words
// Fails: reuses a dictionary word as often as needed
// Fails: is case-sensitive and ignores duplicate dictionary entries
// Fails: leaves the dictionary array unchanged and uses its current contents
// Fails: answers long texts quickly
// Fails: agrees with a brute-force model on generated inputs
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
  const search = (start, remaining) => {
    if (start === text.length) {
      return [];
    }
    for (const word of remaining) {
      if (text.startsWith(word, start)) {
        const rest = search(start + word.length, remaining.filter((other) => other !== word));
        if (rest !== null) {
          return [word, ...rest];
        }
      }
    }
    return null;
  };
  return search(0, [...new Set(words)]);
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
