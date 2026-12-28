// Wrong: goes back up at most one level before it hangs a higher score on a node.
// Fails: puts every score back into its old place
// Fails: places a score that belongs several levels higher than the one before it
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
  const root = { val: saved[0], left: null, right: null };
  const open = [root];
  for (let i = 1; i < saved.length; i++) {
    const node = { val: saved[i], left: null, right: null };
    let parent = open[open.length - 1];
    if (node.val < parent.val) {
      parent.left = node;
    } else {
      open.pop();
      if (open.length > 0 && open[open.length - 1].val < node.val) {
        parent = open.pop();
      }
      parent.right = node;
    }
    open.push(node);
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
