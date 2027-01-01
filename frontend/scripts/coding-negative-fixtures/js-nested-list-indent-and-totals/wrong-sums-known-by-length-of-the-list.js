// Wrong: The sums of a box are kept between two calls as long as its own list has the same length, so a change further inside is not seen.
// Fails: starts from the beginning in every call, with a new list of lines

const known = new WeakMap();

function sumsOf(entry) {
  const { grams = 0, inside } = entry;
  if (!inside) return { things: 1, entries: 0, grams };
  const old = known.get(entry);
  if (old && old.length === inside.length) return old.sums;
  const sums = { things: 0, entries: 0, grams };
  for (const child of inside) {
    const inner = sumsOf(child);
    sums.things += inner.things;
    sums.entries += 1 + inner.entries;
    sums.grams += inner.grams;
  }
  known.set(entry, { length: inside.length, sums });
  return sums;
}

function packingLines(load, levels = Infinity) {
  if (levels === 0) {
    const count = load.reduce((sum, entry) => sum + 1 + sumsOf(entry).entries, 0);
    return count > 0 ? [`... ${count} more`] : [];
  }
  const lines = [];
  function write(list, level) {
    if (level > levels) return;
    for (const entry of list) {
      const { name, inside } = entry;
      const { things, entries, grams } = sumsOf(entry);
      const indent = '  '.repeat(level - 1);
      const note = inside ? ` [${inside.length ? things : 'empty'}]` : '';
      lines.push(`${indent}${name}${note} ${grams} g`);
      if (!inside) continue;
      if (level === levels && entries > 0) lines.push(`${indent}  ... ${entries} more`);
      else write(inside, level + 1);
    }
  }
  write(load, 1);
  return lines;
}

function boxesToRepack(load, maxGrams) {
  const toRow = ({ name, grams = 0, inside }, around) => ({ name, total: grams, inside, around, holdsHeavyBox: false });
  const waiting = load.map((entry) => toRow(entry, null));
  const rows = [];
  while (waiting.length > 0) {
    const row = waiting.pop();
    rows.push(row);
    for (const entry of row.inside ?? []) waiting.push(toRow(entry, row));
  }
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
