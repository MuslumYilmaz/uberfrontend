// Right: a generator goes through the load with a stack of iterators and tells when it goes in and when it comes out.
function* visit(load) {
  const open = [{ entry: null, rest: load[Symbol.iterator]() }];
  while (open.length > 0) {
    const { entry, rest } = open.at(-1);
    const { done, value } = rest.next();
    if (done) {
      open.pop();
      if (entry) yield { entry, level: open.length, out: true };
    } else {
      yield { entry: value, level: open.length, out: false };
      open.push({ entry: value, rest: (value.inside ?? [])[Symbol.iterator]() });
    }
  }
}

function packingLines(load, levels) {
  const last = levels ?? Number.MAX_SAFE_INTEGER;
  const rows = [];
  const open = [{ things: 0, entries: 0, grams: 0 }];
  for (const { entry, level, out } of visit(load)) {
    if (!out) {
      const row = { level, name: entry.name, box: entry.inside, things: 0, entries: 0, grams: entry.grams ?? 0 };
      rows.push(row);
      open.push(row);
      continue;
    }
    const row = open.pop();
    const around = open.at(-1);
    around.things += row.box ? row.things : 1;
    around.entries += row.entries + 1;
    around.grams += row.grams;
  }
  if (last === 0) return rows.length > 0 ? [`... ${rows.length} more`] : [];
  return rows.filter((row) => row.level <= last).flatMap((row) => {
    const start = ' '.repeat(2 * row.level - 2);
    const note = !row.box ? ' ' : row.box.length === 0 ? ' [empty] ' : ` [${row.things}] `;
    const line = `${start}${row.name}${note}${row.grams} g`;
    return row.level === last && row.entries > 0 ? [line, `${start}  ... ${row.entries} more`] : [line];
  });
}

function boxesToRepack(load, maxGrams) {
  const result = [];
  const totals = [0];
  let heavyLevel = 0; // the level of the last box that was too heavy, as long as the boxes around it are open
  for (const { entry, level, out } of visit(load)) {
    if (!out) {
      totals.push(entry.grams ?? 0);
      continue;
    }
    const total = totals.pop();
    totals[totals.length - 1] += total;
    if (!entry.inside || total <= maxGrams) continue;
    if (heavyLevel !== level + 1) result.push({ name: entry.name, over: total - maxGrams });
    heavyLevel = level;
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
