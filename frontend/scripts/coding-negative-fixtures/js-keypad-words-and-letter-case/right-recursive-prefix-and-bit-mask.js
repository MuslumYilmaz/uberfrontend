// Right: a recursive prefix for the keypad words and a bit mask over the letters for the case variants.
const KEYS = { 2: 'abc', 3: 'def', 4: 'ghi', 5: 'jkl', 6: 'mno', 7: 'pqrs', 8: 'tuv', 9: 'wxyz' };

function assertDigits(digits) {
  if (typeof digits !== 'string') {
    throw new TypeError('keypadWords expects a string of digits');
  }
  for (const char of digits) {
    if (char < '2' || char > '9') {
      throw new TypeError('keypadWords expects only the digits 2 to 9');
    }
  }
}

function isAsciiLetter(char) {
  return (char >= 'a' && char <= 'z') || (char >= 'A' && char <= 'Z');
}

function assertText(text) {
  if (typeof text !== 'string') {
    throw new TypeError('letterCasePermutations expects a string');
  }
  for (const char of text) {
    if (!isAsciiLetter(char) && !(char >= '0' && char <= '9')) {
      throw new TypeError('letterCasePermutations expects only ASCII letters and digits');
    }
  }
}

function keypadWords(digits) {
  assertDigits(digits);
  const words = [];
  if (digits.length === 0) {
    return words;
  }
  const build = (index, prefix) => {
    if (index === digits.length) {
      words.push(prefix);
      return;
    }
    for (const letter of KEYS[digits[index]]) {
      build(index + 1, prefix + letter);
    }
  };
  build(0, '');
  return words;
}

function letterCasePermutations(text) {
  assertText(text);
  const chars = [...text.toLowerCase()];
  const letterAt = [];
  chars.forEach((char, i) => {
    if (isAsciiLetter(char)) {
      letterAt.push(i);
    }
  });
  const variants = [];
  for (let mask = 0; mask < 2 ** letterAt.length; mask++) {
    const variant = chars.slice();
    letterAt.forEach((position, bit) => {
      if ((mask >> bit) & 1) {
        variant[position] = variant[position].toUpperCase();
      }
    });
    variants.push(variant.join(''));
  }
  return variants;
}

const stringVariants = { keypadWords, letterCasePermutations };
export default stringVariants;
