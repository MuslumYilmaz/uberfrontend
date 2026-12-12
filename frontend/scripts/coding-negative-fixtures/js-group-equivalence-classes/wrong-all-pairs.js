// Wrong: compares every pair of items and joins them with union-find, about n * n / 2 calls.
// Fails: compares each item with at most one member of each group that exists before it
// Fails: agrees with groups known by construction on generated inputs
// Fails: groups 5,000 items into 50 groups within the call limit
export default function groupEquivalent(items, areEquivalent) {
  if (!Array.isArray(items)) {
    throw new TypeError('groupEquivalent expects an array of items');
  }
  if (typeof areEquivalent !== 'function') {
    throw new TypeError('groupEquivalent expects areEquivalent to be a function');
  }
  // Union-find over every pair: right groups, but n * (n - 1) / 2 calls.
  const parent = items.map((_, index) => index);
  const find = (index) => {
    while (parent[index] !== index) {
      index = parent[index];
    }
    return index;
  };
  for (let i = 0; i < items.length; i++) {
    for (let j = i + 1; j < items.length; j++) {
      if (areEquivalent(items[i], items[j])) {
        const a = find(i);
        const b = find(j);
        if (a !== b) {
          parent[Math.max(a, b)] = Math.min(a, b);
        }
      }
    }
  }
  const groups = [];
  const byRoot = new Map();
  items.forEach((item, index) => {
    const root = find(index);
    if (!byRoot.has(root)) {
      byRoot.set(root, []);
      groups.push(byRoot.get(root));
    }
    byRoot.get(root).push(item);
  });
  return groups;
}
