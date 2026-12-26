// Wrong: takes beads off the right end until the rest looks the same from both ends.
// Fails: finds a piece with an odd number of beads
// Fails: finds a piece with an even number of beads
// Fails: finds a piece that ends with the last bead of the row
export default function longestMirror(row) {
  const fits = (length) => {
    for (let i = 0; i < length / 2; i++) {
      if (row[i] !== row[length - 1 - i]) return false;
    }
    return true;
  };
  let length = row.length;
  while (!fits(length)) length--;
  return row.slice(0, length);
}
