// Right: recursion everywhere, and the list is split with filter: first the root, then the lower scores, then the higher ones.
function findNode(root, score) {
  if (!root) return null;
  if (score === root.val) return root;
  return score < root.val ? findNode(root.left, score) : findNode(root.right, score);
}

function rebuildTree(saved) {
  if (saved.length === 0) return null;
  const [val, ...rest] = saved;
  return {
    val,
    left: rebuildTree(rest.filter((score) => score < val)),
    right: rebuildTree(rest.filter((score) => score > val)),
  };
}

function matchingIndex(sorted, low = 0, high = sorted.length - 1) {
  if (low > high) return -1;
  const middle = (low + high) >> 1;
  const difference = sorted[middle] - middle;
  if (difference === 0) return middle;
  return difference < 0 ? matchingIndex(sorted, middle + 1, high) : matchingIndex(sorted, low, middle - 1);
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
