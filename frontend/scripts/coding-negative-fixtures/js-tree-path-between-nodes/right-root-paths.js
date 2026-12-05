// Right: two root paths found by search and backtracking, compared as prefixes.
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

function pathFromRoot(root, target) {
  const path = [];
  const search = (node) => {
    if (node === null) {
      return false;
    }
    path.push(node);
    if (node === target || search(node.left) || search(node.right)) {
      return true;
    }
    path.pop();
    return false;
  };
  return search(root) ? path : null;
}

function sharedLength(first, second) {
  let shared = 0;
  while (shared < first.length && shared < second.length && first[shared] === second[shared]) {
    shared++;
  }
  return shared;
}

function lowestCommonAncestor(root, a, b) {
  checkArguments(root, a, b, 'lowestCommonAncestor');
  const toA = pathFromRoot(root, a);
  const toB = pathFromRoot(root, b);
  if (toA === null || toB === null) {
    return null;
  }
  return toA[sharedLength(toA, toB) - 1];
}

function pathBetween(root, a, b) {
  checkArguments(root, a, b, 'pathBetween');
  const toA = pathFromRoot(root, a);
  const toB = pathFromRoot(root, b);
  if (toA === null || toB === null) {
    return [];
  }
  const shared = sharedLength(toA, toB);
  return [...toA.slice(shared - 1).reverse(), ...toB.slice(shared)];
}

const treePaths = { lowestCommonAncestor, pathBetween };
export default treePaths;
