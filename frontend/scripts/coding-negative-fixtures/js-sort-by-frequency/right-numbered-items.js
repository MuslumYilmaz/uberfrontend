// Right: every different item gets a number, and the counts stand in an array under this number. The numbers are sorted.
function readItems(items) {
  const numberOf = new Map();
  const counts = [];
  for (const item of items) {
    let number = numberOf.get(item);
    if (number === undefined) {
      number = numberOf.size;
      numberOf.set(item, number);
      counts[number] = 0;
    }
    counts[number] += 1;
  }
  const kinds = [...numberOf.keys()];
  const order = kinds.map((_, number) => number).sort((a, b) => counts[b] - counts[a] || a - b);
  return { kinds, counts, order };
}

function countItems(items) {
  const { kinds, counts, order } = readItems(items);
  return order.map((number) => [kinds[number], counts[number]]);
}

function mostCommonFirst(items) {
  const { kinds, counts, order } = readItems(items);
  const result = [];
  for (const number of order) {
    result.push(...Array(counts[number]).fill(kinds[number]));
  }
  return result;
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
