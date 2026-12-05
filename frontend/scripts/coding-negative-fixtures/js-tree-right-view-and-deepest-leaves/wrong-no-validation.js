// Wrong: skips the node checks and tests children for truthiness, so bad roots, values and children are answered instead of throwing a TypeError.
// Fails: throws a TypeError when the root is not null or a node
// Fails: throws a TypeError for a value that is not an integer anywhere in the tree
// Fails: throws a TypeError for a child that is not null or a node anywhere in the tree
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
  const view = [];
  let level = root ? [root] : [];
  while (level.length > 0) {
    view.push(level[level.length - 1].value);
    const below = [];
    for (const node of level) {
      if (node.left) {
        below.push(node.left);
      }
      if (node.right) {
        below.push(node.right);
      }
    }
    level = below;
  }
  return view;
}

function deepestLeavesSum(root) {
  let level = root ? [root] : [];
  let lastSum = 0;
  while (level.length > 0) {
    let levelSum = 0;
    const next = [];
    for (const node of level) {
      levelSum += node.value;
      if (node.left) {
        next.push(node.left);
      }
      if (node.right) {
        next.push(node.right);
      }
    }
    lastSum = levelSum;
    level = next;
  }
  return lastSum;
}

const binaryTree = { rightView, deepestLeavesSum };
export default binaryTree;
