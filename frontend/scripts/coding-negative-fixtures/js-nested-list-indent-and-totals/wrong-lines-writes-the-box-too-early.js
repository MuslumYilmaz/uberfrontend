// Wrong: writes the line of a box before its entries were read, so the weight in it is only the one of the box.
// Fails: adds the weight of a box and of everything in it
// Fails: counts the things in a box on every level, but not the boxes
// Fails: tells an empty box from a box that holds only empty boxes
// Fails: counts a missing weight as 0 grams
// Fails: writes names and weights as they are
// Fails: keeps entries with the same name apart
// Fails: counts an object that stands at two places at both of them
// Fails: writes one line for everything in a box on the last level
// Fails: counts things and boxes on all deeper levels in the line with more
// Fails: leaves out the line with more only when the box is empty
// Fails: writes every line when the load has no deeper level
// Fails: counts an object at every place, also in the line with more
// Fails: writes a name with spaces at the start as it is, also with levels
// Fails: is right for every number of levels of a larger load
// Fails: takes a load with 100 levels
// Fails: starts from the beginning in every call, with a new list of lines
function packingLines(load, levels = Infinity) {
  const lines = [];
  function pack(list, level) {
    let things = 0;
    let grams = 0;
    let entries = 0;
    for (const entry of list) {
      const box = { things: 0, grams: entry.grams ?? 0, entries: 0 };
      const start = '  '.repeat(level - 1);
      if (level <= levels) {
        if (!entry.inside) lines.push(`${start}${entry.name} ${box.grams} g`);
        else if (entry.inside.length === 0) lines.push(`${start}${entry.name} [empty] ${box.grams} g`);
        else lines.push(`${start}${entry.name} [${box.things}] ${box.grams} g`);
      }
      if (entry.inside) {
        const held = pack(entry.inside, level + 1);
        box.things = held.things;
        box.grams += held.grams;
        box.entries = held.entries;
        if (level === levels && held.entries > 0) lines.push(`${start}  ... ${held.entries} more`);
      } else {
        box.things = 1;
      }
      things += box.things;
      grams += box.grams;
      entries += box.entries + 1;
    }
    return { things, grams, entries };
  }
  const all = pack(load, 1);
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
