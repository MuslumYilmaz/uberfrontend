// Right: a state machine that reads one character per step and names the part of the format it is in.
const DIGIT_VALUES = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 5, 6: 6, 7: 7, 8: 8, 9: 9 };

export default function currencyToCents(text) {
  if (typeof text !== 'string') throw new TypeError(`currencyToCents expects a string, got ${typeof text}`);
  const fail = () => {
    throw new SyntaxError('currencyToCents: malformed amount');
  };
  let state = 'start'; // start, sign, dollar, whole, comma, dot, cent1, cent2
  let negative = false;
  let dollars = 0;
  let cents = 0;
  let commas = 0;
  let run = 0;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const digit = DIGIT_VALUES[ch];
    const isDigit = digit !== undefined && ch.length === 1;
    switch (state) {
      case 'start':
        if (ch === '-') { negative = true; state = 'sign'; break; }
      // falls through: no sign, so the character may be the dollar sign or a digit
      case 'sign':
        if (ch === '$') { state = 'dollar'; break; }
      // falls through
      case 'dollar':
        if (!isDigit) fail();
        dollars = digit;
        run = 1;
        state = 'whole';
        break;
      case 'whole':
        if (isDigit) {
          dollars = dollars * 10 + digit;
          run += 1;
        } else if (ch === ',') {
          if (commas === 0 ? run > 3 : run !== 3) fail();
          commas += 1;
          run = 0;
          state = 'comma';
        } else if (ch === '.') {
          if (commas > 0 && run !== 3) fail();
          state = 'dot';
        } else fail();
        break;
      case 'comma':
        if (!isDigit) fail();
        dollars = dollars * 10 + digit;
        run = 1;
        state = 'whole';
        break;
      case 'dot':
        if (!isDigit) fail();
        cents = digit * 10;
        state = 'cent1';
        break;
      case 'cent1':
        if (!isDigit) fail();
        cents += digit;
        state = 'cent2';
        break;
      default:
        fail();
    }
  }
  if (state === 'whole') {
    if (commas > 0 && run !== 3) fail();
  } else if (state !== 'cent1' && state !== 'cent2') {
    fail();
  }
  const total = dollars * 100 + cents;
  if (total > Number.MAX_SAFE_INTEGER) throw new RangeError('currencyToCents: amount out of range');
  return negative && total > 0 ? -total : total;
}
