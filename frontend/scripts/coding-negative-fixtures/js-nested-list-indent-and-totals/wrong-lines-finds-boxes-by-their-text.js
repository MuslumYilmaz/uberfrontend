// Wrong: asks the finished text of a line whether it belongs to a box, and a thing can have a name such as Mask [2].
// Fails: writes names and weights as they are
function packingLines(load, levels = Infinity) {
  const isBox = (text) => text.replace(/ \d+ g$/, '').endsWith(']');
  const write = (list, level) =>
    list.flatMap(({ name, grams = 0, inside }) => {
      if (!inside) return [{ level, text: `${name} ${grams} g`, grams }];
      const inner = write(inside, level + 1);
      const total = inner.reduce((sum, line) => sum + line.grams, grams);
      const things = inner.filter(({ text }) => !isBox(text)).length;
      return [{ level, text: `${name} [${inside.length > 0 ? things : 'empty'}] ${total} g`, grams }, ...inner];
    });
  const lines = [];
  let folded = 0;
  for (const { level, text } of [...write(load, 1), { level: 0 }]) {
    if (level > levels) {
      folded += 1;
      continue;
    }
    if (folded > 0) lines.push(`${'  '.repeat(levels)}... ${folded} more`);
    folded = 0;
    if (text) lines.push('  '.repeat(level - 1) + text);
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
