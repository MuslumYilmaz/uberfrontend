// Right: no copies: two indexes say which part of the list belongs to a node.
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  function build(start, end) {
    if (start === end) {
      return null;
    }
    let cut = start + 1;
    while (cut < end && saved[cut] < saved[start]) {
      cut++;
    }
    return { val: saved[start], left: build(start + 1, cut), right: build(cut, end) };
  }
  return build(0, saved.length);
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
