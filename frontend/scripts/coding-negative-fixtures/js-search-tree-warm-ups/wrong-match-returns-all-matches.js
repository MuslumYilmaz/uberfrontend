// Wrong: returns a list with every index that matches.
// Fails: returns the index that equals its score
// Fails: finds a match at the first or the last place
// Fails: returns one of the right indexes when several match
// Fails: reads at most 100 of 10,000 scores
// Fails: is right for 300 generated lists
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  let next = 0;
  const build = (limit) => {
    if (next === saved.length || saved[next] > limit) {
      return null;
    }
    const val = saved[next];
    next += 1;
    const left = build(val);
    const right = build(limit);
    return { val, left, right };
  };
  return build(Infinity);
}

function matchingIndex(sorted) {
  const matches = [];
  sorted.forEach((score, index) => {
    if (score === index) matches.push(index);
  });
  return matches.length > 0 ? matches : -1;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
