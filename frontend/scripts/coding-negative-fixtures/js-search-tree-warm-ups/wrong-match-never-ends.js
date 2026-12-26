// Wrong: the lower end stays on the middle, so the search never ends. The limit for the reads stops it.
// Fails: returns -1 when no score equals its index
// Fails: finds a match at the first or the last place
// Fails: reads at most 100 of 10,000 scores
// Fails: is right for 300 generated lists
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
  let low = 0;
  let high = sorted.length - 1;
  while (low <= high) {
    const middle = Math.floor((low + high) / 2);
    if (sorted[middle] === middle) return middle;
    if (sorted[middle] < middle) low = middle;
    else high = middle - 1;
  }
  return -1;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
