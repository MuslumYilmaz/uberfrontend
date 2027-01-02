// Wrong: does not look below the last level with lines, so the boxes above miss a part of their weight.
// Fails: writes one line for everything in a box on the last level
// Fails: counts things and boxes on all deeper levels in the line with more
// Fails: leaves out the line with more only when the box is empty
// Fails: writes one line for the whole load when levels is 0
// Fails: counts an object at every place, also in the line with more
// Fails: writes a name with spaces at the start as it is, also with levels
// Fails: is right for every number of levels of a larger load
// Fails: takes a load with 100 levels
// Fails: starts from the beginning in every call, with a new list of lines
function packingLines(load, levels = Infinity) {
  const lines = [];

  // Writes the lines of one list. Returns what the box around it has to know.
  function pack(list, level) {
    const sums = { things: 0, entries: 0, grams: 0 };
    for (const { name, grams = 0, inside } of list) {
      const place = lines.length;
      if (level <= levels) lines.push(''); // keeps the place, because the text needs the sums of the box

      const held = level < levels ? pack(inside ?? [], level + 1) : { things: 0, entries: (inside ?? []).length, grams: 0 };
      const extra = level === levels && held.entries > 0;
      const total = grams + held.grams;
      let note = '';
      if (inside) note = inside.length > 0 ? ` [${held.things}]` : ' [empty]';
      if (level <= levels) lines[place] = `${'  '.repeat(level - 1)}${name}${note} ${total} g`;
      if (extra) lines.push(`${'  '.repeat(level)}... ${held.entries} more`);

      sums.things += inside ? held.things : 1;
      sums.entries += 1 + held.entries;
      sums.grams += total;
    }
    // The first level without lines of its own: one line for everything in this list.
    if (levels === 0 && sums.entries > 0) {
      lines.push(`${'  '.repeat(level - 1)}... ${sums.entries} more`);
    }
    return sums;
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
