// Wrong: joins the ends of every edge and reports a cycle whenever an edge joins two nodes already connected, ignoring the sides, so a square or a repeated edge counts although its cycle is even.
// Fails: answers false when every cycle is even
// Fails: checks every connected part of the graph
// Fails: answers 40,000 logs, a 24-layer ladder of logs and graphs of up to 60,000 nodes
// Fails: agrees with a small exhaustive model on generated graphs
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
  assertGraph(nodeCount, edges);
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
  for (const [u, v] of edges) {
    const [rootU, sideU] = find(u);
    const [rootV, sideV] = find(v);
    if (rootU === rootV) {
      return true;
    } else {
      parent[rootU] = rootV;
      flipToParent[rootU] = sideU ^ sideV ^ 1;
    }
  }
  return false;
}

const graphs = { dependsOn, hasOddCycle };
export default graphs;
