// Right: takes a whole run of one colour as the middle and grows from there, so odd and even need no extra case.
export default function longestMirror(row) {
  const beads = [...row];
  let best = [];
  let next = 0;
  while (next < beads.length) {
    let left = next;
    let right = next;
    while (beads[right + 1] === beads[next]) right++;
    next = right + 1;
    while (left > 0 && right < beads.length - 1 && beads[left - 1] === beads[right + 1]) {
      left--;
      right++;
    }
    if (right - left + 1 > best.length) best = beads.slice(left, right + 1);
  }
  return best.join('');
}
