// Wrong: The sums are stored under the name and the own weight of a box, so two such boxes with different things share one sum.
// Fails: keeps boxes with the same name apart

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
      if (level <= levels) lines[place] = `${'  '.repeat(level - 1)}${name}${note} ${total} g`;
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
  const toRow = (entry, around) => ({ entry, around, total: entry.grams ?? 0, holds: false });
  const waiting = load.map((entry) => toRow(entry, null));
  const rows = [];
  while (waiting.length > 0) {
    const row = waiting.pop();
    rows.push(row);
    for (const entry of row.entry.inside ?? []) waiting.push(toRow(entry, row));
  }

  const keyOf = ({ name, grams = 0 }) => `${grams} ${name}`;
  const totals = new Map();
  for (let i = rows.length - 1; i >= 0; i -= 1) {
    const row = rows[i];
    if (row.entry.inside) totals.set(keyOf(row.entry), row.total);
    if (row.around) row.around.total += row.total;
  }

  const result = [];
  for (let i = rows.length - 1; i >= 0; i -= 1) {
    const row = rows[i];
    if (!row.entry.inside) continue;
    const total = totals.get(keyOf(row.entry));
    if (total <= maxGrams) continue;
    if (!row.holds) result.push({ name: row.entry.name, over: total - maxGrams });
    if (row.around) row.around.holds = true;
  }
  return result;
}

export default { packingLines, boxesToRepack };
