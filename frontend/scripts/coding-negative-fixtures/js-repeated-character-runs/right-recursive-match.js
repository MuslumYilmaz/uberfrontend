// Right: matches a word against the text recursively, consuming one run at a time.
function assertText(text, name) {
  if (typeof text !== 'string') {
    throw new TypeError(`${name} expects a string`);
  }
}

function assertWords(words) {
  if (!Array.isArray(words)) {
    throw new TypeError('wordsByDroppingRepeats expects an array of dictionary words');
  }
  for (const word of words) {
    if (typeof word !== 'string' || word.length === 0) {
      throw new TypeError('wordsByDroppingRepeats expects every dictionary word to be a non-empty string');
    }
  }
}

function findRuns(text) {
  assertText(text, 'findRuns');
  const result = [];
  let i = 0;
  while (i < text.length) {
    let j = i;
    while (j + 1 < text.length && text[j + 1] === text[i]) {
      j++;
    }
    if (j > i) {
      result.push([i, j]);
    }
    i = j + 1;
  }
  return result;
}

function fits(text, ti, word, wi) {
  if (ti === text.length || wi === word.length) {
    return ti === text.length && wi === word.length;
  }
  if (text[ti] !== word[wi]) {
    return false;
  }
  let textEnd = ti;
  while (textEnd + 1 < text.length && text[textEnd + 1] === text[ti]) {
    textEnd++;
  }
  let wordEnd = wi;
  while (wordEnd + 1 < word.length && word[wordEnd + 1] === word[wi]) {
    wordEnd++;
  }
  if (wordEnd - wi > textEnd - ti) {
    return false;
  }
  return fits(text, textEnd + 1, word, wordEnd + 1);
}

function wordsByDroppingRepeats(text, words) {
  assertText(text, 'wordsByDroppingRepeats');
  assertWords(words);
  const matches = [];
  for (const word of new Set(words)) {
    if (word.length < text.length && fits(text, 0, word, 0)) {
      matches.push(word);
    }
  }
  return matches;
}

export default { findRuns, wordsByDroppingRepeats };
