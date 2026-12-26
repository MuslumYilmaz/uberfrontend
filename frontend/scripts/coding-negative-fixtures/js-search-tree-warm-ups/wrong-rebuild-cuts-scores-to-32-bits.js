// Wrong: compares the scores as 32-bit numbers, so long ones turn into others.
// Fails: keeps 0, negative scores and scores with 15 digits in their places
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  let root = null;
  const add = (node, val) => {
    if (node === null) return { val, left: null, right: null };
    if (((val - node.val) | 0) < 0) node.left = add(node.left, val);
    else node.right = add(node.right, val);
    return node;
  };
  for (const val of saved) {
    root = add(root, val);
  }
  return root;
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
