// Wrong: sets the carry to 1 but never back to 0, so every digit after the first carry is one too high.
// Fails: adds small numbers
export default function addStrings(a, b) {
  let i = a.length - 1;
  let j = b.length - 1;
  let carry = 0;
  let result = '';

  while (i >= 0 || j >= 0) {
    let sum = Number(a[i] ?? 0) + Number(b[j] ?? 0) + carry;
    if (sum >= 10) {
      sum -= 10;
      carry = 1;
    }
    result = sum + result;
    i--;
    j--;
  }

  return carry ? '1' + result : result;
}
