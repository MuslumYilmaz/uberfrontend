// Wrong: lets a whole run be deleted, so 'aab' becomes 'b'.
// Fails: is case-sensitive and counts spaces, digits, punctuation and line breaks as characters
// Fails: keeps letters that are not repeated and never empties a run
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
    let wi = 0;
    let fits = true;
    for (let ti = 0; ti < textRuns.length && fits; ti++) {
      if (wi < wordRuns.length && wordRuns[wi][0] === textRuns[ti][0] && wordRuns[wi][1] <= textRuns[ti][1]) {
        wi++;
      } else if (textRuns[ti][1] < 2) {
        fits = false;
      }
    }
    fits = fits && wi === wordRuns.length;
    if (fits) {
      matches.push(word);
    }
  }
  return matches;
}

const repeats = { findRuns, wordsByDroppingRepeats };
export default repeats;
