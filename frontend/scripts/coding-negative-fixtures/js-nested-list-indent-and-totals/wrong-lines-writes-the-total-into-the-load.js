// Wrong: stores the total weight in the entries of the load.
// Fails: does not change the load while it writes the lines
function packingLines(load, levels = Infinity) {
  const lines = [];
  function pack(list, level) {
    let things = 0;
    let entries = 0;
    for (const entry of list) {
      const place = lines.length;
      if (level <= levels) lines.push('');
      const inside = entry.inside ?? [];
      const held = pack(inside, level + 1);
      entry.total = inside.reduce((sum, inner) => sum + inner.total, entry.grams ?? 0);
      const note = entry.inside ? ` [${inside.length > 0 ? held.things : 'empty'}]` : '';
      if (level <= levels) lines[place] = `${'  '.repeat(level - 1)}${entry.name}${note} ${entry.total} g`;
      things += entry.inside ? held.things : 1;
      entries += 1 + held.entries;
    }
    if (level === levels + 1 && entries > 0) lines.push(`${'  '.repeat(level - 1)}... ${entries} more`);
    return { things, entries };
  }
  pack(load, 1);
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
