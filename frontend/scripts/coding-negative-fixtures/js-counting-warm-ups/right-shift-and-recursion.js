// Right: a merge that takes dancers off copies with shift, and pieces that are cut off one by one.
function busiestAddresses(lines) {
  const groups = lines.reduce((all, line) => {
    const { 1: address } = line.split(/\s+/);
    return all.set(address, [...(all.get(address) ?? []), line]);
  }, new Map());
  const most = Math.max(0, ...[...groups.values()].map((group) => group.length));
  return [...groups].filter(([, group]) => group.length === most).map(([address]) => address).sort();
}

function balancedPieces(steps) {
  if (steps === '') {
    return 0;
  }
  let end = 0;
  let balance = 0;
  do {
    balance += steps.charAt(end) === steps.charAt(0) ? 1 : -1;
    end++;
  } while (balance !== 0);
  return 1 + balancedPieces(steps.slice(end));
}

function pairsOutOfOrder(heights) {
  const count = (line) => {
    if (line.length <= 1) return [line, 0];
    const half = Math.ceil(line.length / 2);
    const [front, a] = count(line.slice(0, half));
    const [back, b] = count(line.slice(half));
    let pairs = a + b;
    const merged = [];
    while (front.length && back.length) {
      if (back[0] < front[0]) {
        pairs += front.length;
        merged.push(back.shift());
      } else {
        merged.push(front.shift());
      }
    }
    return [[...merged, ...front, ...back], pairs];
  };
  return count([...heights])[1];
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
