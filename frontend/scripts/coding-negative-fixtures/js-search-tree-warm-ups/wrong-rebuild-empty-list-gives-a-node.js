// Wrong: makes a root before it checks whether the list has a score.
// Fails: returns null for an empty list and one node for one score
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  const root = { val: saved[0], left: null, right: null };
  for (const val of saved.slice(1)) {
    let node = root;
    for (;;) {
      const side = val < node.val ? 'left' : 'right';
      if (node[side] === null) {
        node[side] = { val, left: null, right: null };
        break;
      }
      node = node[side];
    }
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
