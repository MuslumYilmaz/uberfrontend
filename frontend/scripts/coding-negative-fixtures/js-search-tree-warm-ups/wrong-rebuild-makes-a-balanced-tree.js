// Wrong: sorts the scores and builds a balanced tree from them, which is a search tree but not the saved one.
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
  const sorted = [...saved].sort((a, b) => a - b);
  const build = (from, to) => {
    if (from > to) return null;
    const middle = Math.floor((from + to) / 2);
    return { val: sorted[middle], left: build(from, middle - 1), right: build(middle + 1, to) };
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
