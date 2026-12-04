// Wrong: decompress lets the character of a pair be any character, so the regular expression backtracks and reads 10 as one 0.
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
  const runs = text.match(/(.)\1*/gsu) ?? [];
  return runs.map((run) => [...run].length + [...run][0]).join('');
}

function compressTotals(text) {
  assertText(text, 'compressTotals');
  const counts = new Map();
  for (const char of text) {
    counts.set(char, (counts.get(char) ?? 0) + 1);
  }
  return [...counts].map(([char, count]) => count + char).join('');
}

function decompress(encoded) {
  if (typeof encoded !== 'string') {
    throw new TypeError('decompress expects a string');
  }
  let out = '';
  let consumed = 0;
  for (const match of encoded.matchAll(/([1-9][0-9]*)(.)/gsu)) {
    if (match.index !== consumed) {
      throw new TypeError('decompress expects a count of at least 1 followed by one character');
    }
    out += match[2].repeat(Number(match[1]));
    consumed += match[0].length;
  }
  if (consumed !== encoded.length) {
    throw new TypeError('decompress expects a count of at least 1 followed by one character');
  }
  return out;
}

const runLength = { compressRuns, compressTotals, decompress };
export default runLength;
