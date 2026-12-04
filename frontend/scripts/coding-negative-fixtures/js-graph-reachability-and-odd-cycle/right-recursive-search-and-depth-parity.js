// Right: recursive searches, with a reached set for the dependency and sides taken from the depth parity of a depth-first walk.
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
  const links = new Map();
  logs.forEach(({ referral, source }) => links.set(referral, [...(links.get(referral) ?? []), source]));
  const reached = new Set();
  const walk = (url) => {
    for (const next of links.get(url) ?? []) {
      if (next === to) {
        return true;
      }
      if (!reached.has(next)) {
        reached.add(next);
        if (walk(next)) {
          return true;
        }
      }
    }
    return false;
  };
  return walk(from);
}

function hasOddCycle(nodeCount, edges) {
  assertGraph(nodeCount, edges);
  const around = new Map();
  for (const [u, v] of edges) {
    around.set(u, [...(around.get(u) ?? []), v]);
    around.set(v, [...(around.get(v) ?? []), u]);
  }
  const depth = new Map();
  const visit = (node, level) => {
    depth.set(node, level);
    for (const next of around.get(node) ?? []) {
      if (!depth.has(next)) {
        if (visit(next, level + 1)) {
          return true;
        }
      } else if ((depth.get(next) - level) % 2 === 0) {
        return true;
      }
    }
    return false;
  };
  for (let node = 0; node < nodeCount; node++) {
    if (!depth.has(node) && visit(node, 0)) {
      return true;
    }
  }
  return false;
}

export default { dependsOn, hasOddCycle };
