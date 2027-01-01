// Wrong: keeps the finished lines of each object, and the same object can stand on another level where nothing is folded.
// Fails: counts an object at every place, also in the line with more
function packingLines(load, levels = Infinity) {
  const known = new Map();
  const write = (list, level) => {
    const parts = list.map((entry) => {
      if (known.has(entry)) return known.get(entry);
      const { name, grams = 0, inside } = entry;
      const held = write(inside ?? [], level + 1);
      const total = grams + held.grams;
      const note = inside ? ` [${inside.length > 0 ? held.things : 'empty'}]` : '';
      const part = { things: inside ? held.things : 1, entries: held.entries + 1, grams: total, lines: [`${name}${note} ${total} g`, ...held.lines.map((line) => `  ${line}`)] };
      known.set(entry, part);
      return part;
    });
    const sum = (key) => parts.reduce((all, part) => all + part[key], 0);
    const entries = sum('entries');
    const lines = level <= levels ? parts.flatMap((part) => part.lines) : [];
    if (level === levels + 1 && entries > 0) lines.push(`... ${entries} more`);
    return { things: sum('things'), entries, grams: sum('grams'), lines };
  };
  return write(load, 1).lines;
}

function boxesToRepack(load, maxGrams) {
  const toRow = ({ name, grams = 0, inside }, around) => ({ name, total: grams, inside, around, holdsHeavyBox: false });

  // First loop: one flat list of all entries. Every box comes before the entries in it.
  const waiting = load.map((entry) => toRow(entry, null));
  const rows = [];
  while (waiting.length > 0) {
    const row = waiting.pop();
    rows.push(row);
    for (const entry of row.inside ?? []) waiting.push(toRow(entry, row));
  }

  // Second loop: from the end of this list, so every entry comes before the box around it.
  const result = [];
  for (const row of rows.reverse()) {
    const tooHeavy = row.inside !== undefined && row.total > maxGrams;
    if (tooHeavy && !row.holdsHeavyBox) result.push({ name: row.name, over: row.total - maxGrams });
    if (row.around) {
      row.around.total += row.total;
      if (tooHeavy) row.around.holdsHeavyBox = true;
    }
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
