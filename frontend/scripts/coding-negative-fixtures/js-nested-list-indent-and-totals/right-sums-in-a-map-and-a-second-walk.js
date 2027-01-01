// Right: works out the sums first and keeps them in a Map with the objects as keys, then goes through the load again.
// Every entry of the list, each box before the entries in it.
function inOrder(list) {
  const order = [];
  const open = [...list].reverse();
  while (open.length > 0) {
    const entry = open.pop();
    order.push(entry);
    if (entry.inside) for (let n = entry.inside.length - 1; n >= 0; n -= 1) open.push(entry.inside[n]);
  }
  return order;
}

function sumsFor(order) {
  const sums = new Map();
  for (let n = order.length - 1; n >= 0; n -= 1) {
    const entry = order[n];
    if (sums.has(entry)) continue;
    const sum = { things: entry.inside ? 0 : 1, entries: 1, grams: entry.grams ?? 0 };
    for (const inner of entry.inside ?? []) for (const key of Object.keys(sum)) sum[key] += sums.get(inner)[key];
    sums.set(entry, sum);
  }
  return sums;
}

function packingLines(load, levels = Infinity) {
  const sums = sumsFor(inOrder(load));
  const lines = [];
  const write = (list, level, start) => {
    if (level > levels) {
      const entries = list.reduce((sum, entry) => sum + sums.get(entry).entries, 0);
      if (entries > 0) lines.push(`${start}... ${entries} more`);
      return;
    }
    for (const entry of list) {
      const { things, grams } = sums.get(entry);
      const { inside } = entry;
      lines.push(start + [entry.name, ...(inside ? [`[${inside.length ? things : 'empty'}]`] : []), grams, 'g'].join(' '));
      if (inside) write(inside, level + 1, `${start}  `);
    }
  };
  write(load, 1, '');
  return lines;
}

function boxesToRepack(load, maxGrams) {
  const order = inOrder(load);
  const sums = sumsFor(order);
  const isHeavy = (entry) => Boolean(entry.inside) && sums.get(entry).grams > maxGrams;
  // A box that holds a heavy box at any depth also holds one directly.
  return order.filter((box) => isHeavy(box) && !box.inside.some(isHeavy)).map((box) => ({ name: box.name, over: sums.get(box).grams - maxGrams }));
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
