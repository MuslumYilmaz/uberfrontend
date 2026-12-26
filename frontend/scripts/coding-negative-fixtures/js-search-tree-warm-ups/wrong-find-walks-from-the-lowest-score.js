// Wrong: walks through the nodes from the lowest score to the highest.
// Fails: reads at most 30 nodes of a tree with 1,023 nodes
function findNode(root, score) {
  const open = [];
  let node = root;
  while (node !== null || open.length > 0) {
    while (node !== null) {
      open.push(node);
      node = node.left;
    }
    node = open.pop();
    if (node.val === score) return node;
    if (node.val > score) return null;
    node = node.right;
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
