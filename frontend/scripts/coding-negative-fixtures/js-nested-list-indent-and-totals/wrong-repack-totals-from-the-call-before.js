// Wrong: keeps the total weight of each object for later calls, and the load can be different then.
// Fails: starts from the beginning in every call, with a new list of boxes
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

const totals = new WeakMap();

function boxesToRepack(load, maxGrams) {
  const result = [];
  const open = [{ list: load, next: 0, total: 0, holdsHeavyBox: false }];
  while (open.length > 0) {
    const box = open[open.length - 1];
    if (box.next < box.list.length) {
      const entry = box.list[box.next];
      box.next += 1;
      const { name, grams = 0, inside } = entry;
      const known = inside ? totals.get(entry) : grams;
      if (known !== undefined && (!inside || known <= maxGrams)) box.total += known;
      else open.push({ entry, name, list: inside, next: 0, total: grams, holdsHeavyBox: false });
      continue;
    }
    open.pop();
    const around = open[open.length - 1];
    if (!around) break;
    totals.set(box.entry, box.total);
    around.total += box.total;
    if (box.total <= maxGrams) continue;
    around.holdsHeavyBox = true;
    if (!box.holdsHeavyBox) result.push({ name: box.name, over: box.total - maxGrams });
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
