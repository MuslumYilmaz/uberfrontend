// Wrong: skips the contents of a group whose count is 0 without reading them, so malformed text such as '0[a3]' returns '' instead of throwing a TypeError.
// Fails: decodeNested throws a TypeError for malformed text
const INT_MAX = 2147483647;
const INT_MIN = -2147483648;

function assertString(text, name) {
  if (typeof text !== 'string') {
    throw new TypeError(`${name} expects the text to be a string`);
  }
}
const DIGITS = '0123456789';

function parseInteger(text) {
  assertString(text, 'parseInteger');
  let start = 0;
  while (start < text.length && text[start] === ' ') {
    start++;
  }
  let end = start;
  if (text[end] === '+' || text[end] === '-') {
    end++;
  }
  const firstDigit = end;
  while (end < text.length && DIGITS.includes(text[end])) {
    end++;
  }
  if (end === firstDigit) {
    return 0;
  }
  const value = BigInt(text.slice(start, end));
  if (value > BigInt(INT_MAX)) {
    return INT_MAX;
  }
  if (value < BigInt(INT_MIN)) {
    return INT_MIN;
  }
  return Number(value);
}

function decodeNested(text) {
  assertString(text, 'decodeNested');
  let at = 0;
  const readSequence = () => {
    let out = '';
    while (at < text.length && text[at] !== ']') {
      const char = text[at];
      if (DIGITS.includes(char)) {
        let count = 0;
        while (at < text.length && DIGITS.includes(text[at])) {
          count = count * 10 + Number(text[at]);
          at++;
        }
        if (text[at] !== '[') {
          throw new TypeError('decodeNested expects a [ right after every count');
        }
        at++;
        if (count === 0) {
          let depth = 1;
          while (at < text.length && depth > 0) {
            if (text[at] === '[') {
              depth++;
            } else if (text[at] === ']') {
              depth--;
            }
            at++;
          }
          if (depth > 0) {
            throw new TypeError('decodeNested expects every group to be closed');
          }
          continue;
        }
        const inner = readSequence();
        if (text[at] !== ']') {
          throw new TypeError('decodeNested expects every group to be closed');
        }
        at++;
        out += inner.repeat(count);
      } else if (char === '[') {
        throw new TypeError('decodeNested expects a count before every [');
      } else {
        out += char;
        at++;
      }
    }
    return out;
  };
  const result = readSequence();
  if (at !== text.length) {
    throw new TypeError('decodeNested found a ] without an open group');
  }
  return result;
}

const parsing = { parseInteger, decodeNested };
export default parsing;
