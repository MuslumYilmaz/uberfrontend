// Wrong: halves the list with slice, and every slice reads all the scores that it copies.
// Fails: reads at most 100 of 10,000 scores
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

function matchingIndex(sorted, start = 0) {
  if (sorted.length === 0) return -1;
  const middle = Math.floor(sorted.length / 2);
  const difference = sorted[middle] - (start + middle);
  if (difference === 0) return start + middle;
  return difference < 0
    ? matchingIndex(sorted.slice(middle + 1), start + middle + 1)
    : matchingIndex(sorted.slice(0, middle), start);
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
