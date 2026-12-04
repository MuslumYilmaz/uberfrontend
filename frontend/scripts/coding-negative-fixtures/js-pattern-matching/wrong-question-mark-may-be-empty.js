// Wrong: lets ? match an empty run as well as one character, so '' matches '?'.
// Fails: matches ? and * wildcards against the whole text
// Fails: lets * match an empty run and treats repeated stars as one
// Fails: wildcardMatch agrees with a native regular expression on generated inputs
// Fails: wildcardMatch answers long texts and star-heavy patterns quickly
function assertStrings(text, pattern, name) {
  if (typeof text !== 'string' || typeof pattern !== 'string') {
    throw new TypeError(`${name} expects the text and the pattern to be strings`);
  }
}

function assertStars(pattern) {
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === '*' && (i === 0 || pattern[i - 1] === '*')) {
      throw new TypeError('regexLikeMatch expects every * to follow a character or a dot');
    }
  }
}

function wildcardMatch(text, pattern) {
  assertStrings(text, pattern, 'wildcardMatch');
  let previous = new Array(pattern.length + 1).fill(false);
  previous[0] = true;
  for (let j = 1; j <= pattern.length; j++) {
    previous[j] = previous[j - 1] && (pattern[j - 1] === '*' || pattern[j - 1] === '?');
  }
  for (let i = 1; i <= text.length; i++) {
    const current = new Array(pattern.length + 1).fill(false);
    for (let j = 1; j <= pattern.length; j++) {
      const symbol = pattern[j - 1];
      if (symbol === '*') {
        current[j] = current[j - 1] || previous[j];
      } else if (symbol === '?') {
        current[j] = previous[j - 1] || current[j - 1];
      } else if (symbol === text[i - 1]) {
        current[j] = previous[j - 1];
      }
    }
    previous = current;
  }
  return previous[pattern.length];
}

function regexLikeMatch(text, pattern) {
  assertStrings(text, pattern, 'regexLikeMatch');
  assertStars(pattern);
  let previous = new Array(pattern.length + 1).fill(false);
  previous[0] = true;
  for (let j = 2; j <= pattern.length; j++) {
    previous[j] = pattern[j - 1] === '*' && previous[j - 2];
  }
  for (let i = 1; i <= text.length; i++) {
    const char = text[i - 1];
    const current = new Array(pattern.length + 1).fill(false);
    for (let j = 1; j <= pattern.length; j++) {
      if (pattern[j - 1] === '*') {
        const repeated = pattern[j - 2];
        current[j] = current[j - 2] || ((repeated === '.' || repeated === char) && previous[j]);
      } else {
        current[j] = (pattern[j - 1] === '.' || pattern[j - 1] === char) && previous[j - 1];
      }
    }
    previous = current;
  }
  return previous[pattern.length];
}

const patterns = { wildcardMatch, regexLikeMatch };
export default patterns;
