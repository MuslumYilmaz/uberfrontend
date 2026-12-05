// Wrong: writes each run as its character and length, then parses the runs back with non-digit and digit classes, so a text made of digits loses its runs.
// Fails: is case-sensitive and counts spaces, digits, punctuation and line breaks as characters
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

function encodeRuns(text) {
  return runLengths(text).map(([char, length]) => char + length).join('');
}

function decodeRuns(encoded) {
  return [...encoded.matchAll(/(\D)(\d+)/g)].map((match) => [match[1], Number(match[2])]);
}

function wordsByDroppingRepeats(text, words) {
  assertText(text, 'wordsByDroppingRepeats');
  assertWords(words);
  const textRuns = decodeRuns(encodeRuns(text));
  const matches = [];
  for (const word of new Set(words)) {
    if (word.length >= text.length) {
      continue;
    }
    const wordRuns = decodeRuns(encodeRuns(word));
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
