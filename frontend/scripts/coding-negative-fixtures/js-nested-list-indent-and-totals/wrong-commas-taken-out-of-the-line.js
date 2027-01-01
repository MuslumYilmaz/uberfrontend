// Wrong: Commas are taken out of the whole line, so a name with a comma changes.
// Fails: writes names and weights as they are

function packingLines(load, levels = Infinity) {
  const lines = [];
  function pack(list, level) {
    const sums = { things: 0, entries: 0, grams: 0 };
    for (const { name, grams = 0, inside } of list) {
      const place = lines.length;
      if (level <= levels) lines.push('');
      const held = pack(inside ?? [], level + 1);
      const total = grams + held.grams;
      let note = '';
      if (inside) note = inside.length > 0 ? ` [${held.things}]` : ' [empty]';
      if (level <= levels) {
        const line = `${'  '.repeat(level - 1)}${name}${note} ${total.toLocaleString('en-US')} g`;
        lines[place] = line.replace(/,/g, '');
      }
      sums.things += inside ? held.things : 1;
      sums.entries += 1 + held.entries;
      sums.grams += total;
    }
    if (level === levels + 1 && sums.entries > 0) {
      lines.push(`${'  '.repeat(level - 1)}... ${sums.entries} more`);
    }
    return sums;
  }
  pack(load, 1);
  return lines;
}

function boxesToRepack(load, maxGrams) {
  const toRow = ({ name, grams = 0, inside }, around) => ({ name, total: grams, inside, around, holds: false });
  const waiting = load.map((entry) => toRow(entry, null));
  const rows = [];
  while (waiting.length > 0) {
    const row = waiting.pop();
    rows.push(row);
    for (const entry of row.inside ?? []) waiting.push(toRow(entry, row));
  }
  const result = [];
  for (const row of rows.reverse()) {
    const heavy = row.inside !== undefined && row.total > maxGrams;
    if (heavy && !row.holds) result.push({ name: row.name, over: row.total - maxGrams });
    if (row.around) {
      row.around.total += row.total;
      if (heavy) row.around.holds = true;
    }
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
