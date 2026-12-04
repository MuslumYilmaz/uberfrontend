// Wrong: writes the character before the count, A3B2, so the encoding does not match the contract and decompress cannot read it back.
// Fails: compresses each run into its count and character
// Fails: totals each character in order of first appearance
// Fails: round-trips through compressRuns and decompress
// Fails: keeps spaces, line breaks, punctuation and non-ASCII characters as single characters
// Fails: is case-sensitive
// Fails: handles a string of one hundred thousand characters
// Fails: agrees with a brute-force model on generated inputs
function assertText(text, name) {
  if (typeof text !== 'string') {
    throw new TypeError(`${name} expects a string`);
  }
  if (/[0-9]/.test(text)) {
    throw new TypeError(`${name} expects a text without digits, which would make the encoding ambiguous`);
  }
}

function compressRuns(text) {
  assertText(text, 'compressRuns');
  const chars = Array.from(text);
  let out = '';
  let i = 0;
  while (i < chars.length) {
    let j = i;
    while (j < chars.length && chars[j] === chars[i]) {
      j++;
    }
    out += chars[i] + (j - i);
    i = j;
  }
  return out;
}

function compressTotals(text) {
  assertText(text, 'compressTotals');
  const counts = new Map();
  for (const char of text) {
    counts.set(char, (counts.get(char) ?? 0) + 1);
  }
  let out = '';
  for (const [char, count] of counts) {
    out += char + count;
  }
  return out;
}

function decompress(encoded) {
  if (typeof encoded !== 'string') {
    throw new TypeError('decompress expects a string');
  }
  const chars = Array.from(encoded);
  let out = '';
  let i = 0;
  while (i < chars.length) {
    let digits = '';
    while (i < chars.length && chars[i] >= '0' && chars[i] <= '9') {
      digits += chars[i];
      i++;
    }
    if (digits.length === 0 || digits[0] === '0' || i === chars.length) {
      throw new TypeError('decompress expects a count of at least 1 followed by one character');
    }
    out += chars[i].repeat(Number(digits));
    i++;
  }
  return out;
}

const runLength = { compressRuns, compressTotals, decompress };
export default runLength;
