// Wrong: findIndex reads the list from left to right.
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

function matchingIndex(sorted) {
  return sorted.findIndex((score, index) => score === index);
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
