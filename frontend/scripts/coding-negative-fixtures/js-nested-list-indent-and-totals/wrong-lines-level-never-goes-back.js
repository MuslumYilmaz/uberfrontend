// Wrong: makes the level larger for each box and does not go back after the box.
// Fails: puts two more spaces in front of a line for every level
// Fails: counts a missing weight as 0 grams
// Fails: keeps entries with the same name apart
// Fails: counts an object that stands at two places at both of them
// Fails: writes one line for everything in a box on the last level
// Fails: counts things and boxes on all deeper levels in the line with more
// Fails: leaves out the line with more only when the box is empty
// Fails: writes every line when the load has no deeper level
// Fails: counts an object at every place, also in the line with more
// Fails: writes a name with spaces at the start as it is, also with levels
// Fails: is right for every number of levels of a larger load
// Fails: starts from the beginning in every call, with a new list of lines
function packingLines(load, levels = Infinity) {
  const lines = [];
  let level = 0;
  function pack(list) {
    level += 1;
    const sums = { things: 0, entries: 0, grams: 0 };
    for (const { name, grams = 0, inside } of list) {
      const place = lines.length;
      const start = '  '.repeat(level - 1);
      const visible = level <= levels;
      if (visible) lines.push('');
      const held = inside && inside.length > 0 ? pack(inside) : { things: 0, entries: 0, grams: 0 };
      const total = grams + held.grams;
      const note = inside ? ` [${inside.length > 0 ? held.things : 'empty'}]` : '';
      if (visible) lines[place] = `${start}${name}${note} ${total} g`;
      if (visible && lines.length === place + 1 && held.entries > 0) lines.push(`${start}  ... ${held.entries} more`);
      sums.things += inside ? held.things : 1;
      sums.entries += 1 + held.entries;
      sums.grams += total;
    }
    return sums;
  }
  const all = pack(load);
  if (levels === 0 && all.entries > 0) lines.push(`... ${all.entries} more`);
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
