// Wrong: visits the right child first but treats a depth as unrecorded while its stored value is falsy, so a recorded 0 is overwritten by a node further left.
// Fails: handles zero and negative values
// Fails: agrees with answers known by construction on generated trees
function assertTree(root, name) {
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    if (node === null) {
      continue;
    }
    if (typeof node !== 'object' || !Number.isInteger(node.value)) {
      throw new TypeError(`${name} expects null or nodes { value, left, right } with an integer value and null or node children`);
    }
    pending.push(node.left, node.right);
  }
}

function rightView(root) {
  assertTree(root, 'rightView');
  const view = [];
  const look = (node, depth) => {
    if (node === null) {
      return;
    }
    if (!view[depth]) {
      view[depth] = node.value;
    }
    look(node.right, depth + 1);
    look(node.left, depth + 1);
  };
  look(root, 0);
  return view;
}

function deepestLeavesSum(root) {
  assertTree(root, 'deepestLeavesSum');
  let deepest = -1;
  let sum = 0;
  const descend = (node, depth) => {
    if (node === null) {
      return;
    }
    if (node.left === null && node.right === null) {
      if (depth > deepest) {
        deepest = depth;
        sum = node.value;
      } else if (depth === deepest) {
        sum += node.value;
      }
      return;
    }
    descend(node.left, depth + 1);
    descend(node.right, depth + 1);
  };
  descend(root, 0);
  return sum;
}

const binaryTree = { rightView, deepestLeavesSum };
export default binaryTree;
