// Wrong: returns the last node on the way when the score is missing.
// Fails: returns null when the score is missing or the tree is empty
// Fails: finds 0, negative scores and scores with 15 digits
// Fails: reads at most 30 nodes of a tree with 1,023 nodes
// Fails: follows a chain of 1,000 nodes to its end
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    const next = score < node.val ? node.left : node.right;
    if (next === null) return node;
    node = next;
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
