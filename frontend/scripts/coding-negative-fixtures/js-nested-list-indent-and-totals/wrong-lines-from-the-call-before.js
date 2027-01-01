// Wrong: packingLines gives the same array again when the load has not changed, so the caller can spoil the next answer.
// Fails: starts from the beginning in every call, with a new list of lines

const cache = new Map();

function packingLines(load, levels = Infinity) {
  const key = `${levels}|${JSON.stringify(load)}`;
  if (cache.has(key)) return cache.get(key);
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
    if (level === levels + 1 && sums.entries) lines.push(`${'  '.repeat(level - 1)}... ${sums.entries} more`);
    return sums;
  }
  pack(load, 1);
  cache.set(key, lines);
  return lines;
}

function boxesToRepack(load, maxGrams) {
  const rows = [];
  const waiting = load.map((entry) => ({ entry, around: null }));
  while (waiting.length) {
    const row = waiting.pop();
    row.total = row.entry.grams ?? 0;
    row.holds = false;
    rows.push(row);
    for (const entry of row.entry.inside ?? []) waiting.push({ entry, around: row });
  }
  const result = [];
  for (let i = rows.length - 1; i >= 0; i -= 1) {
    const { entry, around, total, holds } = rows[i];
    const heavy = entry.inside !== undefined && total > maxGrams;
    if (heavy && !holds) result.push({ name: entry.name, over: total - maxGrams });
    if (around) {
      around.total += total;
      if (heavy) around.holds = true;
    }
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
