// Wrong: compressRuns rejects numbers, null and arrays but turns anything else into a string, so true is compressed instead of throwing a TypeError.
// Fails: throws a TypeError when an argument is not a string
function assertText(text, name) {
  if (typeof text !== 'string') {
    throw new TypeError(`${name} expects a string`);
  }
  if (/[0-9]/.test(text)) {
    throw new TypeError(`${name} expects a text without digits, which would make the encoding ambiguous`);
  }
}

function compressRuns(text) {
  if (text == null || typeof text === 'number' || Array.isArray(text)) {
    throw new TypeError('compressRuns expects a string');
  }
  text = String(text);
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
