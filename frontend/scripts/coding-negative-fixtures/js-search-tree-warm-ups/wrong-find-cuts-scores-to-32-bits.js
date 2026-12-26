// Wrong: compares the scores as 32-bit numbers, so long ones turn into others.
// Fails: finds 0, negative scores and scores with 15 digits
function findNode(root, score) {
  let node = root;
  while (node !== null) {
    const difference = (score - node.val) | 0;
    if (difference === 0) return node;
    node = difference < 0 ? node.left : node.right;
  }
  return null;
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
    if (sorted[middle] === middle) {
      return middle;
    }
    if (sorted[middle] < middle) {
      low = middle + 1;
    } else {
      high = middle - 1;
    }
  }
  return -1;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
