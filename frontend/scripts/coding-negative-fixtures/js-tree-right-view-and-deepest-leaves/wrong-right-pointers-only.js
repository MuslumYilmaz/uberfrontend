// Wrong: rightView follows right pointers from the root, so a deeper node in a left subtree never shows.
// Fails: shows a node from a left subtree when nothing lies to its right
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
  for (let node = root; node !== null; node = node.right) {
    view.push(node.value);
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
