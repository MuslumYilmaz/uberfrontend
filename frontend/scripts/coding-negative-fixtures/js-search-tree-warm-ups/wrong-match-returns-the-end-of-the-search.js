// Wrong: returns the place where the search ends without a last look at the score there.
// Fails: returns -1 when no score equals its index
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
  let high = sorted.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (sorted[middle] < middle) low = middle + 1;
    else high = middle;
  }
  return sorted[low] > low ? -1 : low;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
