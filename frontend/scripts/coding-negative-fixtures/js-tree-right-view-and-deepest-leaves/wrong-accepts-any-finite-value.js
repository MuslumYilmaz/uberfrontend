// Wrong: accepts any finite number as a value, so decimals such as 1.5 are answered instead of throwing a TypeError.
// Fails: throws a TypeError for a value that is not an integer anywhere in the tree
function assertTree(root, name) {
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    if (node === null) {
      continue;
    }
    if (typeof node !== 'object' || typeof node.value !== 'number' || !Number.isFinite(node.value)) {
      throw new TypeError(`${name} expects null or nodes { value, left, right } with an integer value and null or node children`);
    }
    pending.push(node.left, node.right);
  }
}

function rightView(root) {
  assertTree(root, 'rightView');
  const view = [];
  let level = root === null ? [] : [root];
  while (level.length > 0) {
    view.push(level[level.length - 1].value);
    const below = [];
    for (const node of level) {
      if (node.left !== null) {
        below.push(node.left);
      }
      if (node.right !== null) {
        below.push(node.right);
      }
    }
    level = below;
  }
  return view;
}

function deepestLeavesSum(root) {
  assertTree(root, 'deepestLeavesSum');
  let level = root === null ? [] : [root];
  let lastSum = 0;
  while (level.length > 0) {
    let levelSum = 0;
    const next = [];
    for (const node of level) {
      levelSum += node.value;
      if (node.left !== null) {
        next.push(node.left);
      }
      if (node.right !== null) {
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
