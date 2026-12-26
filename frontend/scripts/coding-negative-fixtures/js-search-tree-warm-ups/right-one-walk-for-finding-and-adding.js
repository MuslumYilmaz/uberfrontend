// Right: one walk down finds a score and the place for a new one (approach 2).
// Returns the node that holds the score. When there is none, returns the last node on the way down.
function walkDown(root, score) {
  let last = null;
  let node = root;
  while (node !== null) {
    last = node;
    if (node.val === score) {
      return node;
    }
    node = score < node.val ? node.left : node.right;
  }
  return last;
}

function findNode(root, score) {
  const last = walkDown(root, score);
  return last !== null && last.val === score ? last : null;
}

function rebuildTree(saved) {
  let root = null;
  for (const val of saved) {
    const added = { val, left: null, right: null };
    const parent = walkDown(root, val);
    if (parent === null) {
      root = added;
    } else if (val < parent.val) {
      parent.left = added;
    } else {
      parent.right = added;
    }
  }
  return root;
}

function matchingIndex(sorted) {
  let low = 0;
  let high = sorted.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (sorted[middle] < middle) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return sorted[low] === low ? low : -1;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
