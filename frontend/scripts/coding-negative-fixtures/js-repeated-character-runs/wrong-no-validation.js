// Wrong: skips the input checks, so a number, an array or an empty dictionary word is processed instead of throwing a TypeError.
// Fails: throws a TypeError for a non-string text or a bad dictionary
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

function runLengths(text) {
  const runs = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || text[i] !== text[start]) {
      runs.push([text[start], i - start]);
      start = i;
    }
  }
  return runs;
}

function findRuns(text) {
  text = String(text ?? '');
  const result = [];
  let start = 0;
  for (let i = 1; i <= text.length; i++) {
    if (i === text.length || text[i] !== text[start]) {
      if (i - start >= 2) {
        result.push([start, i - 1]);
      }
      start = i;
    }
  }
  return result;
}

function wordsByDroppingRepeats(text, words) {
  text = String(text ?? '');
  words = Array.isArray(words) ? words.filter((word) => typeof word === 'string' && word.length > 0) : [];
  const textRuns = runLengths(text);
  const matches = [];
  for (const word of new Set(words)) {
    if (word.length >= text.length) {
      continue;
    }
    const wordRuns = runLengths(word);
    if (wordRuns.length !== textRuns.length) {
      continue;
    }
    let fits = true;
    for (let i = 0; i < textRuns.length && fits; i++) {
      fits = wordRuns[i][0] === textRuns[i][0] && wordRuns[i][1] <= textRuns[i][1];
    }
    if (fits) {
      matches.push(word);
    }
  }
  return matches;
}

const repeats = { findRuns, wordsByDroppingRepeats };
export default repeats;
