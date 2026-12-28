// Wrong: takes steps as long as the square root of the length and then reads one step entry by entry.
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
  const step = Math.max(1, Math.floor(Math.sqrt(sorted.length)));
  let start = 0;
  while (start + step < sorted.length && sorted[start + step] <= start + step) {
    start += step;
  }
  for (let i = start; i < Math.min(start + step, sorted.length); i++) {
    if (sorted[i] === i) return i;
  }
  return -1;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
