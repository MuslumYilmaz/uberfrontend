// Wrong: when no score is higher than the root, findIndex returns -1, and slice cuts at the wrong place.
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
  const [val] = saved;
  const cut = saved.findIndex((score) => score > val);
  const left = saved.slice(1, cut);
  const right = cut === -1 ? [] : saved.slice(cut);
  return { val, left: rebuildTree(left), right: rebuildTree(right) };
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
