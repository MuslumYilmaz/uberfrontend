// Right: keeps one index that is too low and one that is high enough, and halves the distance between them.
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
  let tooLow = -1;
  let highEnough = sorted.length;
  while (highEnough - tooLow > 1) {
    const middle = Math.floor((tooLow + highEnough) / 2);
    if (sorted[middle] >= middle) {
      highEnough = middle;
    } else {
      tooLow = middle;
    }
  }
  return highEnough < sorted.length && sorted[highEnough] === highEnough ? highEnough : -1;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
