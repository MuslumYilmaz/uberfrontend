// Wrong: writes all lines first and folds the ones with many spaces at the start, and a name can begin with spaces.
// Fails: writes a name with spaces at the start as it is, also with levels
function packingLines(load, levels = Infinity) {
  const all = [];
  const write = (list, start) => {
    const sums = { things: 0, grams: 0 };
    for (const { name, grams = 0, inside } of list) {
      const place = all.push('') - 1;
      const held = write(inside ?? [], `${start}  `);
      const note = inside ? ` [${inside.length > 0 ? held.things : 'empty'}]` : '';
      all[place] = `${start}${name}${note} ${grams + held.grams} g`;
      sums.things += inside ? held.things : 1;
      sums.grams += grams + held.grams;
    }
    return sums;
  };
  write(load, '');
  const lines = [];
  let folded = 0;
  for (const line of [...all, '']) {
    if (line && line.search(/\S/) >= 2 * levels) {
      folded += 1;
      continue;
    }
    if (folded > 0) lines.push(`${'  '.repeat(levels)}... ${folded} more`);
    folded = 0;
    if (line) lines.push(line);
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
