// Right: It takes the entries from the front of a list. With at most 1,000 entries on a level, this is fast enough.

function packingLines(load, levels = Infinity) {
  const lines = [];
  function pack(list, level) {
    const sums = { things: 0, entries: 0, grams: 0 };
    for (const { name, grams = 0, inside } of list) {
      const place = lines.length;
      if (level <= levels) lines.push('');
      const held = pack(inside ?? [], level + 1);
      const total = grams + held.grams;
      let note = '';
      if (inside) note = inside.length > 0 ? ` [${held.things}]` : ' [empty]';
      if (level <= levels) lines[place] = `${'  '.repeat(level - 1)}${name}${note} ${total} g`;
      sums.things += inside ? held.things : 1;
      sums.entries += 1 + held.entries;
      sums.grams += total;
    }
    if (level === levels + 1 && sums.entries > 0) lines.push(`${'  '.repeat(level - 1)}... ${sums.entries} more`);
    return sums;
  }
  pack(load, 1);
  return lines;
}

function boxesToRepack(load, maxGrams) {
  const toNode = ({ name, grams = 0, inside }) => ({ name, total: grams, inside, children: [], heavyInside: false });
  const roots = load.map(toNode);
  const queue = [...roots];
  const all = [];
  while (queue.length > 0) {
    const node = queue.shift();
    all.push(node);
    for (const entry of node.inside ?? []) {
      const child = toNode(entry);
      node.children.push(child);
      queue.push(child);
    }
  }
  for (let i = all.length - 1; i >= 0; i -= 1) {
    const node = all[i];
    for (const child of node.children) {
      node.total += child.total;
      if (child.inside && child.total > maxGrams) node.heavyInside = true;
    }
  }
  const result = [];
  const stack = roots.reverse();
  while (stack.length > 0) {
    const node = stack.pop();
    if (node.inside && node.total > maxGrams && !node.heavyInside) {
      result.push({ name: node.name, over: node.total - maxGrams });
    }
    for (let i = node.children.length - 1; i >= 0; i -= 1) stack.push(node.children[i]);
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
