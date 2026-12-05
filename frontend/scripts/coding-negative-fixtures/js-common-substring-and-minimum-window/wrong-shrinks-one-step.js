// Wrong: shrinks the window at most one character per new right edge, so it can stay longer than necessary.
// Fails: finds the smallest window that holds every required character
// Fails: counts repeated required characters
// Fails: returns the leftmost of several smallest windows
// Fails: minimumWindow agrees with a brute-force model on generated texts
// Fails: minimumWindow answers a 100,000-character text quickly
// Fails: is case-sensitive and treats spaces, digits, symbols and non-ASCII letters as characters
function assertStrings(first, second, name) {
  if (typeof first !== 'string' || typeof second !== 'string') {
    throw new TypeError(`${name} expects two strings`);
  }
}

function longestCommonSubstring(a, b) {
  assertStrings(a, b, 'longestCommonSubstring');
  let bestLength = 0;
  let bestEnd = 0;
  let previous = new Int32Array(b.length + 1);
  let current = new Int32Array(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    const char = a[i - 1];
    for (let j = 1; j <= b.length; j++) {
      current[j] = char === b[j - 1] ? previous[j - 1] + 1 : 0;
      if (current[j] > bestLength) {
        bestLength = current[j];
        bestEnd = i;
      }
    }
    [previous, current] = [current, previous];
  }
  return a.slice(bestEnd - bestLength, bestEnd);
}

function minimumWindow(text, required) {
  assertStrings(text, required, 'minimumWindow');
  if (required.length === 0) {
    return '';
  }
  const need = new Map();
  for (let i = 0; i < required.length; i++) {
    need.set(required[i], (need.get(required[i]) ?? 0) + 1);
  }
  let missing = required.length;
  let bestStart = 0;
  let bestLength = Infinity;
  let left = 0;
  for (let right = 0; right < text.length; right++) {
    const entering = text[right];
    if (need.has(entering)) {
      if (need.get(entering) > 0) {
        missing--;
      }
      need.set(entering, need.get(entering) - 1);
    }
    if (missing === 0) {
      if (right - left + 1 < bestLength) {
        bestLength = right - left + 1;
        bestStart = left;
      }
      const leaving = text[left];
      if (need.has(leaving)) {
        need.set(leaving, need.get(leaving) + 1);
        if (need.get(leaving) > 0) {
          missing++;
        }
      }
      left++;
    }
  }
  return bestLength === Infinity ? '' : text.slice(bestStart, bestStart + bestLength);
}

const substrings = { longestCommonSubstring, minimumWindow };
export default substrings;
