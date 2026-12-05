// Wrong: adds up every leaf, whatever its depth, instead of only the leaves at the greatest depth.
// Fails: leaves out leaves above the greatest depth
// Fails: answers a deep tree of about 200,000 nodes and a full tree of 131,071 nodes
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
  let total = 0;
  const pending = root === null ? [] : [root];
  while (pending.length > 0) {
    const node = pending.pop();
    if (node.left === null && node.right === null) {
      total += node.value;
    }
    if (node.left !== null) {
      pending.push(node.left);
    }
    if (node.right !== null) {
      pending.push(node.right);
    }
  }
  return total;
}

const binaryTree = { rightView, deepestLeavesSum };
export default binaryTree;
