// Wrong: takes the node above the right one as the parent of a higher score.
// Fails: puts every score back into its old place
// Fails: places a score that belongs several levels higher than the one before it
// Fails: keeps 0, negative scores and scores with 15 digits in their places
// Fails: makes a chain from a rising or a falling list of 1,000 scores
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
    if (node.val < open[open.length - 1].val) {
      open[open.length - 1].left = node;
    } else {
      while (open.length > 1 && open[open.length - 1].val < node.val) {
        open.pop();
      }
      open[open.length - 1].right = node;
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
