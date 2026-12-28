// Wrong: compares a number below 1,000,003 for every piece, not the beads. In a long row, two different pieces often share it.
// Fails: finds the longest piece in a long row of mixed colours
const LIMIT = 1000003;
const FACTOR = 131;

export default function longestMirror(row) {
  const count = row.length;
  const power = [1];
  for (let i = 0; i < count; i++) power.push((power[i] * FACTOR) % LIMIT);
  const numbersOf = (text) => {
    const numbers = [0];
    for (let i = 0; i < text.length; i++) numbers.push((numbers[i] * FACTOR + text.charCodeAt(i)) % LIMIT);
    return numbers;
  };
  const forwards = numbersOf(row);
  const backwards = numbersOf([...row].reverse().join(''));
  const part = (numbers, from, to) => (numbers[to] - ((numbers[from] * power[to - from]) % LIMIT) + LIMIT) % LIMIT;
  const fits = (from, to) => part(forwards, from, to) === part(backwards, count - to, count - from);

  let start = 0;
  let length = 0;
  for (let middle = 0; middle < count; middle++) {
    for (const right of [middle, middle + 1]) {
      // The beads that the piece has at least: one in the middle, or none in a gap.
      const core = right === middle ? 1 : 0;
      // Halves the range until the widest piece with this middle is known.
      let low = 0;
      let high = Math.min(middle + 1 - core, count - 1 - middle);
      while (low < high) {
        const half = Math.ceil((low + high) / 2);
        const from = middle + 1 - core - half;
        if (fits(from, from + 2 * half + core)) low = half;
        else high = half - 1;
      }
      const size = 2 * low + core;
      const from = middle + 1 - core - low;
      if (size > length || (size === length && from < start)) {
        start = from;
        length = size;
      }
    }
  }
  return row.slice(start, start + length);
}
