// Wrong: goes through all pairs once for every count, from the highest one down to 1. Long arrays take too long.
// Fails: countItems stays fast with 50,000 items when many of them are equal
// Fails: mostCommonFirst stays fast with 50,000 items when many of them are equal
function countItems(items) {
  const counts = new Map();
  for (const item of items) counts.set(item, (counts.get(item) ?? 0) + 1);

  const pairs = [...counts];
  let highest = 0;
  for (const pair of pairs) {
    if (pair[1] > highest) highest = pair[1];
  }

  const result = [];
  for (let count = highest; count > 0; count -= 1) {
    for (let index = 0; index < pairs.length; index += 1) {
      if (pairs[index][1] === count) result.push(pairs[index]);
    }
  }
  return result;
}

function mostCommonFirst(items) {
  const result = [];
  for (const [item, count] of countItems(items)) {
    for (let copy = 0; copy < count; copy += 1) result.push(item);
  }
  return result;
}

export default { countItems, mostCommonFirst };
