// Wrong: joins the edges one by one, checking each edge only when it reaches it, and returns as soon as an odd cycle shows, so a bad edge after it is never seen.
// Fails: reads the inputs as they are at each call
// Fails: hasOddCycle throws a TypeError for a bad node count or edge list
function assertUrl(url, name) {
  if (typeof url !== 'string' || url === '') {
    throw new TypeError(`${name} expects every URL to be a non-empty string`);
  }
}

function assertLogs(logs) {
  if (!Array.isArray(logs)) {
    throw new TypeError('dependsOn expects an array of logs');
  }
  for (let i = 0; i < logs.length; i++) {
    if (!(i in logs)) {
      throw new TypeError('dependsOn expects an array of logs without empty slots');
    }
    const log = logs[i];
    if (typeof log !== 'object' || log === null) {
      throw new TypeError('dependsOn expects every log to be an object');
    }
    assertUrl(log.referral, 'dependsOn');
    assertUrl(log.source, 'dependsOn');
  }
}

function assertGraph(nodeCount, edges) {
  if (typeof nodeCount !== 'number' || !Number.isInteger(nodeCount) || nodeCount < 0) {
    throw new TypeError('hasOddCycle expects nodeCount to be a non-negative integer');
  }
  if (!Array.isArray(edges)) {
    throw new TypeError('hasOddCycle expects an array of edges');
  }
  for (let i = 0; i < edges.length; i++) {
    if (!(i in edges)) {
      throw new TypeError('hasOddCycle expects an array of edges without empty slots');
    }
    const edge = edges[i];
    if (!Array.isArray(edge) || edge.length !== 2) {
      throw new TypeError('hasOddCycle expects every edge to be an array of two nodes');
    }
    for (const end of [edge[0], edge[1]]) {
      if (!Number.isInteger(end) || end < 0 || end >= nodeCount) {
        throw new TypeError('hasOddCycle expects every node to be an integer from 0 to nodeCount - 1');
      }
    }
  }
}

function dependsOn(logs, from, to) {
  assertLogs(logs);
  assertUrl(from, 'dependsOn');
  assertUrl(to, 'dependsOn');
  const dependentsOf = new Map();
  for (const { referral, source } of logs) {
    if (!dependentsOf.has(source)) {
      dependentsOf.set(source, []);
    }
    dependentsOf.get(source).push(referral);
  }
  const seen = new Set();
  const stack = [to];
  while (stack.length > 0) {
    const url = stack.pop();
    for (const dependent of dependentsOf.get(url) ?? []) {
      if (dependent === from) {
        return true;
      }
      if (!seen.has(dependent)) {
        seen.add(dependent);
        stack.push(dependent);
      }
    }
  }
  return false;
}

function hasOddCycle(nodeCount, edges) {
  assertGraph(nodeCount, []);
  if (!Array.isArray(edges)) {
    throw new TypeError('hasOddCycle expects an array of edges');
  }
  const parent = Array.from({ length: nodeCount }, (_, node) => node);
  const flipToParent = new Array(nodeCount).fill(0);
  const find = (node) => {
    let root = node;
    let flips = 0;
    while (parent[root] !== root) {
      flips ^= flipToParent[root];
      root = parent[root];
    }
    let current = node;
    let toRoot = flips;
    while (parent[current] !== root && parent[current] !== current) {
      const next = parent[current];
      const step = flipToParent[current];
      parent[current] = root;
      flipToParent[current] = toRoot;
      toRoot ^= step;
      current = next;
    }
    return [root, flips];
  };
  for (let i = 0; i < edges.length; i++) {
    assertGraph(nodeCount, [edges[i]]);
    const [u, v] = edges[i];
    const [rootU, sideU] = find(u);
    const [rootV, sideV] = find(v);
    if (rootU === rootV) {
      if (sideU === sideV) {
        return true;
      }
    } else {
      parent[rootU] = rootV;
      flipToParent[rootU] = sideU ^ sideV ^ 1;
    }
  }
  return false;
}

const graphs = { dependsOn, hasOddCycle };
export default graphs;
