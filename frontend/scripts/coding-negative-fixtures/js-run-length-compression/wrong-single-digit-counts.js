// Wrong: decompress reads one digit as the count, so 12A becomes one 2 followed by one A.
// Fails: decompresses a count-and-character encoding
// Fails: round-trips through compressRuns and decompress
// Fails: handles a string of one hundred thousand characters
// Fails: throws a TypeError for a malformed encoding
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
    out += (j - i) + chars[i];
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
    out += count + char;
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
    if (i < chars.length && chars[i] >= '0' && chars[i] <= '9') {
      digits = chars[i];
      i++;
    }
    if (digits.length === 0 || i === chars.length) {
      throw new TypeError('decompress expects a count of at least 1 followed by one character');
    }
    out += chars[i].repeat(Number(digits));
    i++;
  }
  return out;
}

const runLength = { compressRuns, compressTotals, decompress };
export default runLength;
