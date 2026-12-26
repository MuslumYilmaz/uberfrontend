// Right: the nodes are made by a class, and a recursive function adds one score after the other.
class TreeNode {
  constructor(val) {
    this.val = val;
    this.left = null;
    this.right = null;
  }
}

function findNode(root, score) {
  let node = root;
  while (node) {
    if (node.val === score) return node;
    node = node.val > score ? node.left : node.right;
  }
  return null;
}

function add(node, val) {
  if (node === null) return new TreeNode(val);
  if (val < node.val) node.left = add(node.left, val);
  else node.right = add(node.right, val);
  return node;
}

function rebuildTree(saved) {
  return saved.reduce(add, null);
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
