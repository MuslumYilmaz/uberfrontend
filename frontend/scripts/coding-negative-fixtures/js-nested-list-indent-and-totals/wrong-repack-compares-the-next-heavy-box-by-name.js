// Wrong: asks whether the next heavy box stands in a box with this name, and its neighbour can have the same name as the box around both.
// Fails: looks only at the boxes inside a box, not at other boxes with its name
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
  const rows = [];
  const waiting = [...load].reverse().map((entry) => ({ entry, around: null }));
  while (waiting.length > 0) {
    const { entry, around } = waiting.pop();
    const row = { name: entry.name, total: entry.grams ?? 0, isBox: entry.inside !== undefined, around };
    rows.push(row);
    for (const inner of [...(entry.inside ?? [])].reverse()) waiting.push({ entry: inner, around: row });
  }
  for (const { around, total } of rows.map((row, n) => rows[rows.length - 1 - n])) if (around) around.total += total;
  const heavy = rows.filter((row) => row.isBox && row.total > maxGrams);
  return heavy.filter((row, n) => heavy[n + 1]?.around?.name !== row.name).map(({ name, total }) => ({ name, over: total - maxGrams }));
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
