// Right: the classic recursive ancestor search that also counts how many of a and b it met, and paths walked down from that ancestor.
function checkArguments(root, a, b, name) {
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    if (node === null) {
      continue;
    }
    if (typeof node !== 'object') {
      throw new TypeError(`${name} expects null or nodes { value, left, right } whose children are null or nodes`);
    }
    pending.push(node.left, node.right);
  }
  for (const target of [a, b]) {
    if (typeof target !== 'object' || target === null) {
      throw new TypeError(`${name} expects a and b to be node objects`);
    }
  }
}

function findAncestor(root, a, b) {
  let found = 0;
  const search = (node) => {
    if (node === null) {
      return null;
    }
    const left = search(node.left);
    const right = search(node.right);
    if (node === a) {
      found++;
    }
    if (node === b && b !== a) {
      found++;
    }
    if (node === a || node === b || (left !== null && right !== null)) {
      return node;
    }
    return left !== null ? left : right;
  };
  const answer = search(root);
  return found === (a === b ? 1 : 2) ? answer : null;
}

function pathDown(from, target) {
  const path = [];
  const walk = (node) => {
    if (node === null) {
      return false;
    }
    path.push(node);
    if (node === target || walk(node.left) || walk(node.right)) {
      return true;
    }
    path.pop();
    return false;
  };
  walk(from);
  return path;
}

function lowestCommonAncestor(root, a, b) {
  checkArguments(root, a, b, 'lowestCommonAncestor');
  return findAncestor(root, a, b);
}

function pathBetween(root, a, b) {
  checkArguments(root, a, b, 'pathBetween');
  const top = findAncestor(root, a, b);
  if (top === null) {
    return [];
  }
  return [...pathDown(top, a).reverse(), ...pathDown(top, b).slice(1)];
}

export default { lowestCommonAncestor, pathBetween };
