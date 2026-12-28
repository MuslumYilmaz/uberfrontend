// Wrong: returns the node that was added last and not the root.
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
  let root = null;
  let last = null;
  for (const val of saved) {
    last = { val, left: null, right: null };
    if (root === null) {
      root = last;
      continue;
    }
    let node = root;
    for (;;) {
      const side = val < node.val ? 'left' : 'right';
      if (node[side] === null) {
        node[side] = last;
        break;
      }
      node = node[side];
    }
  }
  return last;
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
