// Wrong: compares a 32-bit number (a hash) for every piece, not the beads. Two different pieces can have the same number.
// Fails: finds the longest piece in a long row of two colours
export default function longestMirror(row) {
  const power = [1];
  for (let i = 0; i < row.length; i++) power.push(Math.imul(power[i], 31));
  const numbersOf = (text) => {
    const numbers = [0];
    for (let i = 0; i < text.length; i++) numbers.push((Math.imul(numbers[i], 31) + text.charCodeAt(i)) | 0);
    return numbers;
  };
  const forwards = numbersOf(row);
  const backwards = numbersOf([...row].reverse().join(''));
  const part = (numbers, from, to) => (numbers[to] - Math.imul(numbers[from], power[to - from])) | 0;
  const fits = (from, to) => part(forwards, from, to) === part(backwards, row.length - to, row.length - from);

  let start = 0;
  let length = 0;
  for (let middle = 0; middle < row.length; middle++) {
    for (const right of [middle, middle + 1]) {
      // Halves the range until the widest piece with this middle is known.
      let low = 0;
      let high = Math.min(middle + 1, row.length - right);
      while (low < high) {
        const half = Math.ceil((low + high) / 2);
        if (fits(middle + 1 - half, right + half)) low = half;
        else high = half - 1;
      }
      const size = right - middle - 1 + 2 * low;
      if (size > length) {
        start = middle + 1 - low;
        length = size;
      }
    }
  }
  return row.slice(start, start + length);
}
