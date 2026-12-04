// Right: a recursive validator, an explicit stack of [node, depth] pairs for the view, and two passes for the sum (greatest depth first, then the nodes at that depth).
function assertNode(node, name) {
  if (node === null) {
    return;
  }
  if (node === undefined || typeof node !== 'object' || typeof node.value !== 'number' || !Number.isInteger(node.value)) {
    throw new TypeError(`${name} expects a binary tree of integer values`);
  }
  assertNode(node.left, name);
  assertNode(node.right, name);
}

function rightView(root) {
  assertNode(root, 'rightView');
  const view = [];
  const stack = root === null ? [] : [[root, 0]];
  while (stack.length > 0) {
    const [node, depth] = stack.pop();
    if (depth === view.length) {
      view.push(node.value);
    }
    if (node.left !== null) {
      stack.push([node.left, depth + 1]);
    }
    if (node.right !== null) {
      stack.push([node.right, depth + 1]);
    }
  }
  return view;
}

function nodesWithDepth(root) {
  const found = [];
  const stack = root === null ? [] : [[root, 0]];
  while (stack.length > 0) {
    const [node, depth] = stack.pop();
    found.push([node, depth]);
    if (node.left !== null) {
      stack.push([node.left, depth + 1]);
    }
    if (node.right !== null) {
      stack.push([node.right, depth + 1]);
    }
  }
  return found;
}

function deepestLeavesSum(root) {
  assertNode(root, 'deepestLeavesSum');
  const found = nodesWithDepth(root);
  let greatest = -1;
  for (const [, depth] of found) {
    greatest = Math.max(greatest, depth);
  }
  let total = 0;
  for (const [node, depth] of found) {
    if (depth === greatest) {
      total += node.value;
    }
  }
  return total;
}

export default { rightView, deepestLeavesSum };
