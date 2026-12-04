// Wrong: counts each character with a regular expression built from it, so a dot counts every character and a star throws a SyntaxError.
// Fails: keeps spaces, line breaks, punctuation and non-ASCII characters as single characters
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
  let out = '';
  for (const char of new Set(text)) {
    out += text.match(new RegExp(char, 'gu')).length + char;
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
