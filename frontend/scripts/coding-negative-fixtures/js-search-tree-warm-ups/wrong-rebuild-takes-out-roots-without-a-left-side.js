// Wrong: takes a score out of the list of the caller when the next one is higher.
// Fails: leaves the saved list as it was
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  if (saved.length === 0) return null;
  if (saved[1] > saved[0]) {
    const val = saved.shift();
    return { val, left: null, right: rebuildTree(saved) };
  }
  const [val, ...rest] = saved;
  return {
    val,
    left: rebuildTree(rest.filter((score) => score < val)),
    right: rebuildTree(rest.filter((score) => score > val)),
  };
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
