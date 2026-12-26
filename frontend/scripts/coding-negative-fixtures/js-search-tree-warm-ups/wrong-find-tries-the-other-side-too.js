// Wrong: goes to the right side first, but searches the other side as well when the score is not there.
// Fails: reads at most 30 nodes of a tree with 1,023 nodes
function findNode(root, score) {
  if (root === null || root.val === score) {
    return root;
  }
  const [first, second] = score < root.val ? [root.left, root.right] : [root.right, root.left];
  return findNode(first, score) || findNode(second, score);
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
