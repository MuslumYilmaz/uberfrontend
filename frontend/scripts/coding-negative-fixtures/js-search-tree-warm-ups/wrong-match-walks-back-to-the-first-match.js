// Wrong: finds a match with few reads and then walks back one entry at a time to the first one.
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
  let low = 0;
  let high = sorted.length - 1;
  while (low <= high) {
    let middle = Math.floor((low + high) / 2);
    if (sorted[middle] === middle) {
      while (middle > 0 && sorted[middle - 1] === middle - 1) middle--;
      return middle;
    }
    if (sorted[middle] < middle) low = middle + 1;
    else high = middle - 1;
  }
  return -1;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
