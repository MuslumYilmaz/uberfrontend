// Wrong: checks a log's URLs only when the search follows that log, and answers as soon as the target is reached, so a bad log the search never follows is never seen.
// Fails: reads the inputs as they are at each call
// Fails: dependsOn throws a TypeError for bad logs or URLs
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
  if (!Array.isArray(logs)) {
    throw new TypeError('dependsOn expects an array of logs');
  }
  assertUrl(from, 'dependsOn');
  assertUrl(to, 'dependsOn');
  const logsOf = new Map();
  for (const log of logs) {
    if (typeof log !== 'object' || log === null) {
      throw new TypeError('dependsOn expects every log to be an object');
    }
    if (!logsOf.has(log.referral)) {
      logsOf.set(log.referral, []);
    }
    logsOf.get(log.referral).push(log);
  }
  const seen = new Set();
  const queue = [from];
  for (let head = 0; head < queue.length; head++) {
    for (const log of logsOf.get(queue[head]) ?? []) {
      assertUrl(log.referral, 'dependsOn');
      assertUrl(log.source, 'dependsOn');
      const next = log.source;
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
  for (const [u, v] of edges) {
    neighbours[u].push(v);
    neighbours[v].push(u);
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
