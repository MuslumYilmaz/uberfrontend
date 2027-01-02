// Right: packingLines works out the sums of each box again with functions that read everything in it. That is slower, but the page asks for a time only in boxesToRepack.
const weightOf = (entry) => (entry.inside ?? []).reduce((sum, inner) => sum + weightOf(inner), entry.grams ?? 0);
const thingsIn = (entry) => entry.inside.reduce((sum, inner) => sum + (inner.inside ? thingsIn(inner) : 1), 0);
const entriesIn = (list) => list.reduce((sum, entry) => sum + 1 + entriesIn(entry.inside ?? []), 0);

function packingLines(load, levels = Infinity, start = '') {
  if (levels === 0) return load.length > 0 ? [`${start}... ${entriesIn(load)} more`] : [];
  const lines = [];
  for (const entry of load) {
    if (!entry.inside) lines.push(`${start}${entry.name} ${weightOf(entry)} g`);
    else if (entry.inside.length === 0) lines.push(`${start}${entry.name} [empty] ${weightOf(entry)} g`);
    else lines.push(`${start}${entry.name} [${thingsIn(entry)}] ${weightOf(entry)} g`, ...packingLines(entry.inside, levels - 1, `${start}  `));
  }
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
