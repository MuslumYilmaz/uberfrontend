// Wrong: checks children only while searching and stops as soon as a and b have both been seen, so a bad child further on is never reached.
// Fails: answers for the tree as it is at each call
// Fails: throws a TypeError when the root or a node in the tree is not a tree node
function checkArguments(root, a, b, name) {
  if (root !== null && typeof root !== 'object') {
    throw new TypeError(`${name} expects null or a node as the root`);
  }
  for (const target of [a, b]) {
    if (typeof target !== 'object' || target === null) {
      throw new TypeError(`${name} expects a and b to be node objects`);
    }
  }
}

function parentsOf(root, a, b) {
  const parents = new Map();
  if (root === null) {
    return parents;
  }
  parents.set(root, null);
  const pending = [root];
  while (pending.length > 0 && !(parents.has(a) && parents.has(b))) {
    const node = pending.shift();
    for (const child of [node.left, node.right]) {
      if (child !== null && typeof child !== 'object') {
        throw new TypeError('expects null or a node as each child');
      }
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
  const parents = parentsOf(root, a, b);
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
  const parents = parentsOf(root, a, b);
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
