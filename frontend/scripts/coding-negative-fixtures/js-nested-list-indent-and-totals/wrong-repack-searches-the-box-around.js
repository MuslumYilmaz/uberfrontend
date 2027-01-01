// Wrong: searches the list of all entries for the box around each entry, which takes far too long for 100,000 levels.
// Fails: finds the right box in a load with 100,000 levels
// Fails: finds 50,000 boxes that are too heavy in one load
function packingLines(load, levels = Infinity) {
  const lines = [];

  // Writes the lines of one list. Returns what the box around it has to know.
  function pack(list, level) {
    const sums = { things: 0, entries: 0, grams: 0 };
    for (const { name, grams = 0, inside } of list) {
      const place = lines.length;
      if (level <= levels) lines.push(''); // keeps the place, because the text needs the sums of the box

      const held = pack(inside ?? [], level + 1);
      const total = grams + held.grams;
      let note = '';
      if (inside) note = inside.length > 0 ? ` [${held.things}]` : ' [empty]';
      if (level <= levels) lines[place] = `${'  '.repeat(level - 1)}${name}${note} ${total} g`;

      sums.things += inside ? held.things : 1;
      sums.entries += 1 + held.entries;
      sums.grams += total;
    }
    // The first level without lines of its own: one line for everything in this list.
    if (level === levels + 1 && sums.entries > 0) {
      lines.push(`${'  '.repeat(level - 1)}... ${sums.entries} more`);
    }
    return sums;
  }

  pack(load, 1);
  return lines;
}

function boxesToRepack(load, maxGrams) {
  let count = 0;
  const toRow = ({ name, grams = 0, inside }, around) => ({ name, total: grams, inside, around, number: (count += 1), holdsHeavyBox: false });

  // First loop: one flat list of all entries. Every box comes before the entries in it.
  const waiting = load.map((entry) => toRow(entry, null));
  const rows = [];
  while (waiting.length > 0) {
    const row = waiting.pop();
    rows.push(row);
    for (const entry of row.inside ?? []) waiting.push(toRow(entry, row.number));
  }

  // Second loop: from the end of this list, so every entry comes before the box around it.
  const result = [];
  for (const row of rows.reverse()) {
    const tooHeavy = row.inside !== undefined && row.total > maxGrams;
    if (tooHeavy && !row.holdsHeavyBox) result.push({ name: row.name, over: row.total - maxGrams });
    if (row.around) {
      const [around] = rows.filter(({ number }) => number === row.around);
      around.total += row.total;
      if (tooHeavy) around.holdsHeavyBox = true;
    }
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
