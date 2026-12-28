// Right: a slice for each side, cut at the first score that is higher than the root.
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  if (saved.length === 0) {
    return null;
  }
  const val = saved[0];
  const found = saved.findIndex((score) => score > val);
  const cut = found === -1 ? saved.length : found;
  return { val, left: rebuildTree(saved.slice(1, cut)), right: rebuildTree(saved.slice(cut)) };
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
