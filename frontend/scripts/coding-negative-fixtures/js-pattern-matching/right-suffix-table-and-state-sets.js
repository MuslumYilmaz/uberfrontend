// Right: a table over suffixes for wildcards, and a set of pattern positions advanced one character at a time for the starred elements.
function wildcardMatch(text, pattern) {
  if (typeof text !== 'string' || typeof pattern !== 'string') {
    throw new TypeError('wildcardMatch expects two strings');
  }
  let next = new Array(pattern.length + 1).fill(false);
  next[pattern.length] = true;
  for (let j = pattern.length - 1; j >= 0; j--) {
    next[j] = pattern[j] === '*' && next[j + 1];
  }
  for (let i = text.length - 1; i >= 0; i--) {
    const row = new Array(pattern.length + 1).fill(false);
    for (let j = pattern.length - 1; j >= 0; j--) {
      if (pattern[j] === '*') {
        row[j] = row[j + 1] || next[j];
      } else {
        row[j] = (pattern[j] === '?' || pattern[j] === text[i]) && next[j + 1];
      }
    }
    next = row;
  }
  return next[0];
}

function regexLikeMatch(text, pattern) {
  if (typeof text !== 'string' || typeof pattern !== 'string') {
    throw new TypeError('regexLikeMatch expects two strings');
  }
  const elements = [];
  for (let i = 0; i < pattern.length; i++) {
    if (pattern[i] === '*') {
      if (i === 0 || pattern[i - 1] === '*') {
        throw new TypeError('regexLikeMatch expects every * to follow a character or a dot');
      }
      elements[elements.length - 1].starred = true;
    } else {
      elements.push({ char: pattern[i], starred: false });
    }
  }
  const close = (positions) => {
    const reached = new Set();
    const pending = [...positions];
    while (pending.length > 0) {
      const position = pending.pop();
      if (reached.has(position)) {
        continue;
      }
      reached.add(position);
      if (position < elements.length && elements[position].starred) {
        pending.push(position + 1);
      }
    }
    return reached;
  };
  let current = close([0]);
  for (let i = 0; i < text.length && current.size > 0; i++) {
    const following = [];
    for (const position of current) {
      const element = elements[position];
      if (element && (element.char === '.' || element.char === text[i])) {
        following.push(element.starred ? position : position + 1);
      }
    }
    current = close(following);
  }
  return current.has(elements.length);
}

export default { wildcardMatch, regexLikeMatch };
