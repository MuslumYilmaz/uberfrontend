// Right: a breadth-first search over text positions with parent pointers, so the first split found is rebuilt backwards.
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
  const cameFrom = new Array(text.length + 1).fill(-1);
  const seen = new Array(text.length + 1).fill(false);
  const queue = [0];
  seen[0] = true;
  while (queue.length > 0) {
    const start = queue.shift();
    if (start === text.length) {
      break;
    }
    const limit = Math.min(text.length, start + longest);
    for (let end = start + 1; end <= limit; end++) {
      if (!seen[end] && dictionary.has(text.slice(start, end))) {
        seen[end] = true;
        cameFrom[end] = start;
        queue.push(end);
      }
    }
  }
  if (!seen[text.length]) {
    return null;
  }
  const pieces = [];
  for (let end = text.length; end > 0; end = cameFrom[end]) {
    pieces.push(text.slice(cameFrom[end], end));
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
