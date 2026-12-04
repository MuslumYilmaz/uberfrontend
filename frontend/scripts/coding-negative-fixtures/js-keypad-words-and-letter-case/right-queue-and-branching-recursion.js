// Right: a queue that extends the shortest words first, and a recursion that branches into a lower-case and an upper-case letter.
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
  if (digits === '') {
    return [];
  }
  const queue = [''];
  let head = 0;
  while (queue[head].length < digits.length) {
    const word = queue[head];
    head++;
    for (const letter of KEYS[digits[word.length]]) {
      queue.push(word + letter);
    }
  }
  return queue.slice(head);
}

function letterCasePermutations(text) {
  assertText(text);
  const variants = [];
  const visit = (index, built) => {
    if (index === text.length) {
      variants.push(built);
      return;
    }
    const char = text[index];
    if (isAsciiLetter(char)) {
      visit(index + 1, built + char.toUpperCase());
      visit(index + 1, built + char.toLowerCase());
    } else {
      visit(index + 1, built + char);
    }
  };
  visit(0, '');
  return variants;
}

export default { keypadWords, letterCasePermutations };
