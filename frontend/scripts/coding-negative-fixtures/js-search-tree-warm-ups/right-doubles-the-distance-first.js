// Right: looks at the places 1, 2, 4, 8 and so on, and then searches between the last two of them.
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
  let end = 1;
  while (end < sorted.length && sorted[end] < end) {
    end *= 2;
  }
  let low = Math.floor(end / 2);
  let high = Math.min(end, sorted.length - 1);
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (sorted[middle] < middle) {
      low = middle + 1;
    } else {
      high = middle;
    }
  }
  return sorted[low] === low ? low : -1;
}

const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
