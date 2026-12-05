// Right: one index and a running count, flushing the last run after the loop.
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
  let count = 0;
  for (let i = 0; i < chars.length; i++) {
    count++;
    if (i === chars.length - 1 || chars[i + 1] !== chars[i]) {
      out += count + chars[i];
      count = 0;
    }
  }
  return out;
}

function compressTotals(text) {
  assertText(text, 'compressTotals');
  const order = [];
  const counts = {};
  for (const char of text) {
    if (!(char in counts)) {
      counts[char] = 0;
      order.push(char);
    }
    counts[char]++;
  }
  return order.map((char) => counts[char] + char).join('');
}

function decompress(encoded) {
  if (typeof encoded !== 'string') {
    throw new TypeError('decompress expects a string');
  }
  if (!/^(?:[1-9][0-9]*[^0-9])*$/su.test(encoded)) {
    throw new TypeError('decompress expects a count of at least 1 followed by one character');
  }
  let out = '';
  for (const [, count, char] of encoded.matchAll(/([1-9][0-9]*)([^0-9])/gsu)) {
    out += char.repeat(Number(count));
  }
  return out;
}

export default { compressRuns, compressTotals, decompress };
