// Wrong: a node has no property for a child that is missing.
// Fails: puts every score back into its old place
// Fails: returns null for an empty list and one node for one score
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
  const node = { val: saved[0] };
  const lower = saved.filter((score) => score < node.val);
  const higher = saved.filter((score) => score > node.val);
  if (lower.length > 0) node.left = rebuildTree(lower);
  if (higher.length > 0) node.right = rebuildTree(higher);
  return node;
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
