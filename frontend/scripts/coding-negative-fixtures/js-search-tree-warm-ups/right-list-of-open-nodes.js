// Right: no recursion: a list keeps the nodes whose right side can still come.
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  if (saved.length === 0) {
    return null;
  }
  const root = { val: saved[0], left: null, right: null };
  const open = [root];
  for (let i = 1; i < saved.length; i++) {
    const added = { val: saved[i], left: null, right: null };
    let parent = open[open.length - 1];
    if (added.val < parent.val) {
      parent.left = added;
    } else {
      while (open.length > 0 && open[open.length - 1].val < added.val) {
        parent = open.pop();
      }
      parent.right = added;
    }
    open.push(added);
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
