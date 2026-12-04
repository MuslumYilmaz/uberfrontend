// Wrong: lowestCommonAncestor uses the textbook recursion that returns a node as soon as it matches a or b, so when only one of them is in the tree it returns that node instead of null.
// Fails: returns null and an empty path when a node is not in the tree
// Fails: agrees with paths known by construction on generated trees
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

function parentsOf(root) {
  const parents = new Map();
  if (root === null) {
    return parents;
  }
  parents.set(root, null);
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    for (const child of [node.left, node.right]) {
      if (child !== null) {
        parents.set(child, node);
        pending.push(child);
      }
    }
  }
  return parents;
}

function upToRoot(start, parents) {
  const chain = [];
  for (let node = start; node !== null; node = parents.get(node)) {
    chain.push(node);
  }
  return chain;
}

function lowestCommonAncestor(root, a, b) {
  checkArguments(root, a, b, 'lowestCommonAncestor');
  const search = (node) => {
    if (node === null || node === a || node === b) {
      return node;
    }
    const left = search(node.left);
    const right = search(node.right);
    if (left !== null && right !== null) {
      return node;
    }
    return left !== null ? left : right;
  };
  return search(root);
}

function pathBetween(root, a, b) {
  checkArguments(root, a, b, 'pathBetween');
  const parents = parentsOf(root);
  if (!parents.has(a) || !parents.has(b)) {
    return [];
  }
  const fromB = upToRoot(b, parents);
  const onB = new Set(fromB);
  const up = [];
  for (const node of upToRoot(a, parents)) {
    up.push(node);
    if (onB.has(node)) {
      break;
    }
  }
  const meeting = up[up.length - 1];
  const down = fromB.slice(0, fromB.indexOf(meeting)).reverse();
  return [...up, ...down];
}

const treePaths = { lowestCommonAncestor, pathBetween };
export default treePaths;
