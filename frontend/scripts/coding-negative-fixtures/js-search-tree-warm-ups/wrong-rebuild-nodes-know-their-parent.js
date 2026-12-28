// Wrong: every node has a fourth property, parent.
// Fails: puts every score back into its old place
// Fails: returns null for an empty list and one node for one score
// Fails: places a score that belongs several levels higher than the one before it
// Fails: keeps 0, negative scores and scores with 15 digits in their places
// Fails: rebuilds 200 generated trees
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  if (saved.length === 0) return null;
  const root = { val: saved[0], left: null, right: null, parent: null };
  let node = root;
  for (const val of saved.slice(1)) {
    if (val < node.val) {
      node.left = { val, left: null, right: null, parent: node };
      node = node.left;
      continue;
    }
    let up = node;
    while (up.parent !== null) {
      if (up.parent.val < val && up === up.parent.left) node = up.parent;
      else if (up.parent.val > val) break;
      up = up.parent;
    }
    node.right = { val, left: null, right: null, parent: node };
    node = node.right;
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
