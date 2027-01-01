// Wrong: stores the sums of a box under its name, its own weight and its number of entries, and two boxes can have all three in common.
// Fails: keeps entries with the same name apart
function packingLines(load, levels = Infinity) {
  const known = new Map();
  const sumsOf = (entry) => {
    const { name, grams = 0, inside } = entry;
    const key = JSON.stringify([name, grams, inside?.length]);
    if (known.has(key)) return known.get(key);
    const sums = { things: inside ? 0 : 1, entries: 1, grams };
    for (const inner of inside ?? []) {
      const held = sumsOf(inner);
      sums.things += held.things;
      sums.entries += held.entries;
      sums.grams += held.grams;
    }
    known.set(key, sums);
    return sums;
  };
  const lines = [];
  const write = (list, level) => {
    const start = '  '.repeat(level - 1);
    if (level > levels) {
      const entries = list.reduce((sum, entry) => sum + sumsOf(entry).entries, 0);
      if (entries > 0) lines.push(`${start}... ${entries} more`);
      return;
    }
    for (const entry of list) {
      const { things, grams } = sumsOf(entry);
      const note = entry.inside ? ` [${entry.inside.length > 0 ? things : 'empty'}]` : '';
      lines.push(`${start}${entry.name}${note} ${grams} g`);
      write(entry.inside ?? [], level + 1);
    }
  };
  write(load, 1);
  return lines;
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
