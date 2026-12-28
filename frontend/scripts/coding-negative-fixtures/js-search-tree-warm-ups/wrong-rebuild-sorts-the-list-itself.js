// Wrong: sorts the list of the caller to learn how many scores are lower.
// Fails: leaves the saved list as it was
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  const order = [...saved];
  const sorted = saved.sort((a, b) => a - b);
  let next = 0;
  const build = (from, to) => {
    if (from > to) return null;
    const val = order[next++];
    const place = sorted.indexOf(val);
    const left = build(from, place - 1);
    const right = build(place + 1, to);
    return { val, left, right };
  };
  return build(0, sorted.length - 1);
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
