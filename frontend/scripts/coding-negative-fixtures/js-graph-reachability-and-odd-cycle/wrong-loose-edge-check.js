// Wrong: reads each edge's first two entries as numbers without checking them, so short pairs, strings, decimals and out-of-range nodes are not rejected.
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
    if (edge === null || typeof edge !== 'object') {
      throw new TypeError('hasOddCycle expects every edge to be an object');
    }
  }
}

function dependsOn(logs, from, to) {
  assertLogs(logs);
  assertUrl(from, 'dependsOn');
  assertUrl(to, 'dependsOn');
  const sourcesOf = new Map();
  for (const { referral, source } of logs) {
    if (!sourcesOf.has(referral)) {
      sourcesOf.set(referral, []);
    }
    sourcesOf.get(referral).push(source);
  }
  const seen = new Set();
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    for (const next of sourcesOf.get(queue[head]) ?? []) {
      if (next === to) {
        return true;
      }
      if (!seen.has(next)) {
        seen.add(next);
        queue.push(next);
      }
    }
  }
  return false;
}

function hasOddCycle(nodeCount, edges) {
  assertGraph(nodeCount, edges);
  const neighbours = Array.from({ length: nodeCount }, () => []);
  for (const edge of edges) {
    const u = Math.trunc(Number(edge[0])) || 0;
    const v = Math.trunc(Number(edge[1])) || 0;
    if (u >= 0 && v >= 0 && u < nodeCount && v < nodeCount) {
      neighbours[u].push(v);
      neighbours[v].push(u);
    }
  }
  const side = new Array(nodeCount).fill(-1);
  for (let start = 0; start < nodeCount; start++) {
    if (side[start] !== -1) {
      continue;
    }
    side[start] = 0;
    const queue = [start];
    for (let head = 0; head < queue.length; head++) {
      const node = queue[head];
      for (const next of neighbours[node]) {
        if (side[next] === -1) {
          side[next] = 1 - side[node];
          queue.push(next);
        } else if (side[next] === side[node]) {
          return true;
        }
      }
    }
  }
  return false;
}

const graphs = { dependsOn, hasOddCycle };
export default graphs;
