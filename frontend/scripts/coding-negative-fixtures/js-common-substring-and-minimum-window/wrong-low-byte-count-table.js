// Wrong: counts characters in a 256-entry table indexed by the low byte of each character code, so š (U+0161) is counted as a.
// Fails: is case-sensitive and treats spaces, digits, symbols and non-ASCII letters as characters
function assertStrings(first, second, name) {
  if (typeof first !== 'string' || typeof second !== 'string') {
    throw new TypeError(`${name} expects two strings`);
  }
}
const BASE = 131;
const MOD = 2147483647;

// The smallest start in a of a substring of this length that also occurs in b, or -1.
function firstSharedStart(a, b, length) {
  if (length === 0) {
    return 0;
  }
  let power = 1;
  for (let k = 1; k < length; k++) {
    power = (power * BASE) % MOD;
  }
  const startsByHash = new Map();
  let hash = 0;
  for (let j = 0; j < b.length; j++) {
    if (j >= length) {
      hash = (hash - ((b.charCodeAt(j - length) * power) % MOD) + MOD) % MOD;
    }
    hash = (hash * BASE + b.charCodeAt(j)) % MOD;
    if (j >= length - 1) {
      const starts = startsByHash.get(hash) ?? [];
      starts.push(j - length + 1);
      startsByHash.set(hash, starts);
    }
  }
  hash = 0;
  for (let i = 0; i < a.length; i++) {
    if (i >= length) {
      hash = (hash - ((a.charCodeAt(i - length) * power) % MOD) + MOD) % MOD;
    }
    hash = (hash * BASE + a.charCodeAt(i)) % MOD;
    const start = i - length + 1;
    const candidates = start >= 0 ? startsByHash.get(hash) : undefined;
    if (candidates && candidates.some((other) => a.startsWith(b.slice(other, other + length), start))) {
      return start;
    }
  }
  return -1;
}

function longestCommonSubstring(a, b) {
  assertStrings(a, b, 'longestCommonSubstring');
  let low = 0;
  let high = Math.min(a.length, b.length);
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (firstSharedStart(a, b, middle) >= 0) {
      low = middle;
    } else {
      high = middle - 1;
    }
  }
  const start = firstSharedStart(a, b, low);
  return a.slice(start, start + low);
}

// The smallest start of a window of this length that holds every required character, or -1.
function firstWindowStart(text, need, kinds, length) {
  const counts = new Int32Array(256);
  let satisfied = 0;
  for (let i = 0; i < text.length; i++) {
    const entering = text.charCodeAt(i) & 255;
    counts[entering]++;
    if (need[entering] > 0 && counts[entering] === need[entering]) {
      satisfied++;
    }
    if (i >= length) {
      const leaving = text.charCodeAt(i - length) & 255;
      if (need[leaving] > 0 && counts[leaving] === need[leaving]) {
        satisfied--;
      }
      counts[leaving]--;
    }
    if (i >= length - 1 && satisfied === kinds) {
      return i - length + 1;
    }
  }
  return -1;
}

function minimumWindow(text, required) {
  assertStrings(text, required, 'minimumWindow');
  if (required.length === 0 || required.length > text.length) {
    return '';
  }
  const need = new Int32Array(256);
  let kinds = 0;
  for (let i = 0; i < required.length; i++) {
    if (need[required.charCodeAt(i) & 255]++ === 0) {
      kinds++;
    }
  }
  if (firstWindowStart(text, need, kinds, text.length) < 0) {
    return '';
  }
  let low = required.length;
  let high = text.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (firstWindowStart(text, need, kinds, middle) >= 0) {
      high = middle;
    } else {
      low = middle + 1;
    }
  }
  const start = firstWindowStart(text, need, kinds, low);
  return text.slice(start, start + low);
}

const substrings = { longestCommonSubstring, minimumWindow };
export default substrings;
