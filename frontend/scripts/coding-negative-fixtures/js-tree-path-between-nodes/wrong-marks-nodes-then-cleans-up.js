// Wrong: marks each node it reaches with a temporary property, skipping frozen nodes, and deletes the marks before returning, so the caller's nodes are still written to during the call.
// Fails: never writes to the tree, not even temporarily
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
  const marked = [];
  const pending = [root];
  while (pending.length > 0) {
    const node = pending.pop();
    if (Object.isExtensible(node)) {
      node.reached = true;
      marked.push(node);
    }
    for (const child of [node.left, node.right]) {
      if (child !== null) {
        parents.set(child, node);
        pending.push(child);
      }
    }
  }
  for (const node of marked) {
    delete node.reached;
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
  const parents = parentsOf(root);
  if (!parents.has(a) || !parents.has(b)) {
    return null;
  }
  const aboveA = new Set(upToRoot(a, parents));
  for (let node = b; node !== null; node = parents.get(node)) {
    if (aboveA.has(node)) {
      return node;
    }
  }
  return null;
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
