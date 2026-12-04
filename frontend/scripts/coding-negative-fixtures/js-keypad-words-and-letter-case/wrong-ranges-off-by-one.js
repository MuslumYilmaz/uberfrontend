// Wrong: compares characters with range bounds that are one character too wide, so '/', ':', '@', '[', a backtick and '{' are accepted in the text instead of throwing a TypeError.
// Fails: letterCasePermutations throws a TypeError unless text is a string of ASCII letters and digits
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
  return (char >= '`' && char <= '{') || (char >= '@' && char <= '[');
}

function assertText(text) {
  if (typeof text !== 'string') {
    throw new TypeError('letterCasePermutations expects a string');
  }
  for (const char of text) {
    if (!isAsciiLetter(char) && !(char >= '/' && char <= ':')) {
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
