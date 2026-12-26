// Wrong: takes the limit for the full tree as a limit for every tree and stops after 30 nodes.
// Fails: follows a chain of 1,000 nodes to its end
function findNode(root, score) {
  let node = root;
  for (let read = 0; read < 30 && node !== null; read++) {
    if (node.val === score) return node;
    node = score < node.val ? node.left : node.right;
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
