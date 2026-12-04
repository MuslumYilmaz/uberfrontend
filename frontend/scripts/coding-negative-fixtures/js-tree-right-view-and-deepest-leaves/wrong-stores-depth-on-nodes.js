// Wrong: deepestLeavesSum writes each node's depth onto the node, which changes the caller's tree and throws on frozen nodes.
// Fails: leaves the tree unchanged, even when its nodes are frozen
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
  if (root === null) {
    return 0;
  }
  root.depth = 0;
  const queue = [root];
  let greatest = 0;
  let total = 0;
  for (let i = 0; i < queue.length; i++) {
    const node = queue[i];
    if (node.depth > greatest) {
      greatest = node.depth;
      total = 0;
    }
    total += node.value;
    for (const child of [node.left, node.right]) {
      if (child !== null) {
        child.depth = node.depth + 1;
        queue.push(child);
      }
    }
  }
  return total;
}

const binaryTree = { rightView, deepestLeavesSum };
export default binaryTree;
