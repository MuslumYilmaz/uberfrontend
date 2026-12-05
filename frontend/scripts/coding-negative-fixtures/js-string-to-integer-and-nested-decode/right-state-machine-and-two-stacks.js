// Right: a state machine for parseInteger and two parallel stacks, one of counts and one of saved texts, for decodeNested.
function parseInteger(text) {
  if (typeof text !== 'string') {
    throw new TypeError('parseInteger expects a string');
  }
  let state = 'spaces';
  let negative = false;
  let value = 0;
  for (const char of text) {
    const isDigit = char.length === 1 && char.charCodeAt(0) >= 48 && char.charCodeAt(0) <= 57;
    if (state === 'spaces' && char === ' ') {
      continue;
    }
    if (state === 'spaces' && (char === '+' || char === '-')) {
      negative = char === '-';
      state = 'sign';
      continue;
    }
    if (!isDigit) {
      break;
    }
    state = 'digits';
    value = Math.min(value * 10 + Number(char), 2147483648);
  }
  if (negative) {
    return value === 0 ? 0 : -value;
  }
  return Math.min(value, 2147483647);
}

function decodeNested(text) {
  if (typeof text !== 'string') {
    throw new TypeError('decodeNested expects a string');
  }
  const counts = [];
  const saved = [];
  let current = '';
  let i = 0;
  while (i < text.length) {
    const code = text.charCodeAt(i);
    if (code >= 48 && code <= 57) {
      let count = 0;
      while (i < text.length && text.charCodeAt(i) >= 48 && text.charCodeAt(i) <= 57) {
        count = count * 10 + (text.charCodeAt(i) - 48);
        i++;
      }
      if (text[i] !== '[') {
        throw new TypeError('decodeNested expects [ after a count');
      }
      counts.push(count);
      saved.push(current);
      current = '';
      i++;
    } else if (text[i] === '[') {
      throw new TypeError('decodeNested expects a count before [');
    } else if (text[i] === ']') {
      if (counts.length === 0) {
        throw new TypeError('decodeNested found an unmatched ]');
      }
      current = saved.pop() + current.repeat(counts.pop());
      i++;
    } else {
      current += text[i];
      i++;
    }
  }
  if (counts.length > 0) {
    throw new TypeError('decodeNested found an unclosed group');
  }
  return current;
}

export default { parseInteger, decodeNested };
