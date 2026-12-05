// Wrong: checks every child but only the values that end up in the answer (the view, or the leaves), so a bad value on a hidden node slips through.
// Fails: throws a TypeError for a value that is not an integer anywhere in the tree
function assertChild(child, name) {
  if (child !== null && (typeof child !== 'object' || child === undefined)) {
    throw new TypeError(`${name} expects null or a node as a child`);
  }
}

function assertValue(value, name) {
  if (!Number.isInteger(value)) {
    throw new TypeError(`${name} expects integer values`);
  }
}

function collectDepths(root, name) {
  assertChild(root, name);
  const depths = [];
  let level = root === null ? [] : [root];
  while (level.length > 0) {
    depths.push(level);
    const below = [];
    for (const node of level) {
      assertChild(node.left, name);
      assertChild(node.right, name);
      if (node.left !== null) {
        below.push(node.left);
      }
      if (node.right !== null) {
        below.push(node.right);
      }
    }
    level = below;
  }
  return depths;
}

function rightView(root) {
  return collectDepths(root, 'rightView').map((level) => {
    const value = level[level.length - 1].value;
    assertValue(value, 'rightView');
    return value;
  });
}

function deepestLeavesSum(root) {
  const depths = collectDepths(root, 'deepestLeavesSum');
  for (const level of depths) {
    for (const node of level) {
      if (node.left === null && node.right === null) {
        assertValue(node.value, 'deepestLeavesSum');
      }
    }
  }
  if (depths.length === 0) {
    return 0;
  }
  return depths[depths.length - 1].reduce((sum, node) => sum + node.value, 0);
}

export default { rightView, deepestLeavesSum };
