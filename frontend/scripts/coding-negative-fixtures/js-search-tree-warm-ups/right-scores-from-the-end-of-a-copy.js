// Right: takes the scores from the end of a reversed copy, so the list of the caller stays as it is.
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  const rest = [...saved].reverse();
  const build = (limit) => {
    if (rest.length === 0 || rest.at(-1) > limit) {
      return null;
    }
    const node = { val: rest.pop(), left: null, right: null };
    node.left = build(node.val);
    node.right = build(limit);
    return node;
  };
  return build(Infinity);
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
