// Wrong: The answer from the call before is used again when the load has as many entries and the same weight as before.
// Fails: starts from the beginning in every call, with a new list of boxes

function packingLines(load, levels = Infinity) {
  const lines = [];
  function pack(list, level) {
    const sums = { things: 0, entries: 0, grams: 0 };
    for (const { name, grams = 0, inside } of list) {
      const place = lines.length;
      if (level <= levels) lines.push('');
      const held = pack(inside ?? [], level + 1);
      const total = grams + held.grams;
      const note = inside ? ` [${inside.length ? held.things : 'empty'}]` : '';
      if (level <= levels) lines[place] = `${'  '.repeat(level - 1)}${name}${note} ${total} g`;
      sums.things += inside ? held.things : 1;
      sums.entries += 1 + held.entries;
      sums.grams += total;
    }
    if (level === levels + 1 && sums.entries > 0) {
      lines.push(`${'  '.repeat(level - 1)}... ${sums.entries} more`);
    }
    return sums;
  }
  pack(load, 1);
  return lines;
}

const cache = new WeakMap();

function stamp(load) {
  let count = 0;
  let grams = 0;
  const stack = [load];
  while (stack.length) {
    for (const entry of stack.pop()) {
      count += 1;
      grams += entry.grams ?? 0;
      if (entry.inside) stack.push(entry.inside);
    }
  }
  return `${count}:${grams}`;
}

function boxesToRepack(load, maxGrams) {
  const key = `${maxGrams}:${stamp(load)}`;
  const old = cache.get(load);
  if (old && old.key === key) return old.result.map((item) => ({ ...item }));

  const toRow = ({ name, grams = 0, inside }, around) => ({ name, total: grams, inside, around, heavy: false });
  const waiting = load.map((entry) => toRow(entry, null));
  const rows = [];
  while (waiting.length) {
    const row = waiting.pop();
    rows.push(row);
    for (const entry of row.inside ?? []) waiting.push(toRow(entry, row));
  }
  const result = [];
  for (const row of rows.reverse()) {
    const tooHeavy = row.inside !== undefined && row.total > maxGrams;
    if (tooHeavy && !row.heavy) result.push({ name: row.name, over: row.total - maxGrams });
    if (row.around) {
      row.around.total += row.total;
      if (tooHeavy) row.around.heavy = true;
    }
  }
  cache.set(load, { key, result });
  return result.map((item) => ({ ...item }));
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
