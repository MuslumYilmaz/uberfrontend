// Right: a sorted copy and the place of every score in it say how many scores belong to the left side.
function findNode(root, score) {
  let node = root;
  while (node !== null && node.val !== score) {
    node = score < node.val ? node.left : node.right;
  }
  return node;
}

function rebuildTree(saved) {
  const inOrder = [...saved].sort((a, b) => a - b);
  const places = new Map(inOrder.map((score, place) => [score, place]));
  const build = (start, from, to) => {
    if (from > to) return null;
    const place = places.get(saved[start]);
    const sizeOfLeft = place - from;
    return {
      val: saved[start],
      left: build(start + 1, from, place - 1),
      right: build(start + 1 + sizeOfLeft, place + 1, to),
    };
  };
  return build(0, 0, saved.length - 1);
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
