// Right: two pointers that return to the last star for wildcards, and memoised recursion for the starred elements.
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
  let t = 0;
  let p = 0;
  let star = -1;
  let resume = 0;
  while (t < text.length) {
    if (p < pattern.length && pattern[p] === '*') {
      star = p;
      resume = t;
      p++;
    } else if (p < pattern.length && (pattern[p] === '?' || pattern[p] === text[t])) {
      t++;
      p++;
    } else if (star !== -1) {
      p = star + 1;
      resume++;
      t = resume;
    } else {
      return false;
    }
  }
  while (p < pattern.length && pattern[p] === '*') {
    p++;
  }
  return p === pattern.length;
}

function regexLikeMatch(text, pattern) {
  assertStrings(text, pattern, 'regexLikeMatch');
  assertStars(pattern);
  const memo = new Map();
  const matchFrom = (i, j) => {
    const key = i * (pattern.length + 1) + j;
    if (memo.has(key)) {
      return memo.get(key);
    }
    let result;
    if (j === pattern.length) {
      result = i === text.length;
    } else {
      const first = i < text.length && (pattern[j] === '.' || pattern[j] === text[i]);
      if (pattern[j + 1] === '*') {
        result = matchFrom(i, j + 2) || (first && matchFrom(i + 1, j));
      } else {
        result = first && matchFrom(i + 1, j + 1);
      }
    }
    memo.set(key, result);
    return result;
  };
  return matchFrom(0, 0);
}

const patterns = { wildcardMatch, regexLikeMatch };
export default patterns;
