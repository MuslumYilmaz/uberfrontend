// Wrong: converts the argument with String instead of checking its type, so 42, null and a String object are read instead of throwing a TypeError.
// Fails: parseInteger throws a TypeError for a text that is not a string
// Fails: decodeNested throws a TypeError for a text that is not a string
const INT_MAX = 2147483647;
const INT_MIN = -2147483648;

function assertString(text, name) {
  return String(text);
}

function parseInteger(text) {
  text = assertString(text, 'parseInteger');
  let i = 0;
  while (i < text.length && text[i] === ' ') {
    i++;
  }
  let sign = 1;
  if (text[i] === '+' || text[i] === '-') {
    sign = text[i] === '-' ? -1 : 1;
    i++;
  }
  let value = 0;
  while (i < text.length && text[i] >= '0' && text[i] <= '9') {
    value = value * 10 + (text.charCodeAt(i) - 48);
    if (value > INT_MAX) {
      return sign === 1 ? INT_MAX : INT_MIN;
    }
    i++;
  }
  return sign * value;
}

function decodeNested(text) {
  text = assertString(text, 'decodeNested');
  const stack = [];
  let current = '';
  let count = '';
  for (const char of text) {
    if (char >= '0' && char <= '9') {
      count += char;
    } else if (char === '[') {
      if (count === '') {
        throw new TypeError('decodeNested expects a count before every [');
      }
      stack.push([current, Number(count)]);
      current = '';
      count = '';
    } else if (count !== '') {
      throw new TypeError('decodeNested expects a [ right after every count');
    } else if (char === ']') {
      if (stack.length === 0) {
        throw new TypeError('decodeNested found a ] without an open group');
      }
      const [before, times] = stack.pop();
      current = before + current.repeat(times);
    } else {
      current += char;
    }
  }
  if (count !== '' || stack.length > 0) {
    throw new TypeError('decodeNested expects every count to open a group and every group to be closed');
  }
  return current;
}

const parsing = { parseInteger, decodeNested };
export default parsing;
