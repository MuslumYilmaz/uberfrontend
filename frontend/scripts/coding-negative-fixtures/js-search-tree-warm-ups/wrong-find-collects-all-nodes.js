// Wrong: puts all nodes into a Map before it looks for the score.
// Fails: reads at most 30 nodes of a tree with 1,023 nodes
function findNode(root, score) {
  const nodes = new Map();
  const collect = (node) => {
    if (node === null) return;
    nodes.set(node.val, node);
    collect(node.left);
    collect(node.right);
  };
  collect(root);
  return nodes.get(score) ?? null;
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
