// Wrong: treats only lower-case letters as letters, so an upper-case letter in the text is kept as it is and its variants are lost.
// Fails: letterCasePermutations gives the same strings whatever case the letters start in
// Fails: letterCasePermutations agrees with the case rules on generated strings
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
      for (const letter of KEYS[digit]) {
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
      if (char >= 'a' && char <= 'z') {
        next.push(variant + char, variant + char.toUpperCase());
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
