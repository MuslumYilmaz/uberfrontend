// Right: looks at the first and the last score before it searches, and reads the middle score again for every comparison.
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  let next = 0;
  const build = (limit) => {
    if (next === saved.length || saved[next] > limit) {
      return null;
    }
    const val = saved[next];
    next += 1;
    const left = build(val);
    const right = build(limit);
    return { val, left, right };
  };
  return build(Infinity);
}

function matchingIndex(sorted) {
  const last = sorted.length - 1;
  if (last < 0 || sorted[0] > 0 || sorted[last] < last) return -1;
  if (sorted[0] === 0) return 0;
  if (sorted[last] === last) return last;
  let low = 0;
  let high = last;
  while (low <= high) {
    const middle = Math.trunc((low + high) / 2);
    if (sorted[middle] < middle) low = middle + 1;
    if (sorted[middle] > middle) high = middle - 1;
    if (sorted[middle] === middle) return middle;
  }
  return -1;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
