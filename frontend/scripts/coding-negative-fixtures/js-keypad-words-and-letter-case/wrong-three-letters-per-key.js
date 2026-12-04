// Wrong: works out three letters per key from the digit, which gives 7 pqr, 8 stu and 9 vwx instead of pqrs, tuv and wxyz.
// Fails: keypadWords spells 7 and 9 with four letters each and 8 with tuv
// Fails: keypadWords lists all 65,536 words of eight digits
// Fails: keypadWords agrees with the keypad on generated digit strings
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
  if (digits.length === 0) {
    return [];
  }
  let words = [''];
  for (const digit of digits) {
    const next = [];
    for (const word of words) {
      const first = 97 + 3 * (Number(digit) - 2);
      for (const letter of String.fromCharCode(first, first + 1, first + 2)) {
        next.push(word + letter);
      }
    }
    words = next;
  }
  return words;
}

function letterCasePermutations(text) {
  assertText(text);
  let variants = [''];
  for (const char of text) {
    const next = [];
    for (const variant of variants) {
      if (isAsciiLetter(char)) {
        next.push(variant + char.toLowerCase(), variant + char.toUpperCase());
      } else {
        next.push(variant + char);
      }
    }
    variants = next;
  }
  return variants;
}

const stringVariants = { keypadWords, letterCasePermutations };
export default stringVariants;
