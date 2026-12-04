// Wrong: sorts the matching words instead of keeping dictionary order.
// Fails: is case-sensitive and counts spaces, digits, punctuation and line breaks as characters
// Fails: finds the dictionary words reachable by dropping repeated letters
// Fails: keeps letters that are not repeated and never empties a run
// Fails: keeps dictionary order, keeps the first of repeated entries and leaves the inputs unchanged
// Fails: handles texts of one hundred thousand characters and texts with many runs
// Fails: agrees with a brute-force model on generated inputs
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
  assertText(text, 'findRuns');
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
  assertText(text, 'wordsByDroppingRepeats');
  assertWords(words);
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
  return matches.sort();
}

const repeats = { findRuns, wordsByDroppingRepeats };
export default repeats;
