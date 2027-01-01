// Wrong: gives each box a new list with all heavy boxes in it, so 50,000 boxes are copied on 50,000 levels.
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
  const open = [{ list: load, next: 0, total: 0, found: [] }];
  for (;;) {
    const box = open[open.length - 1];
    if (box.next < box.list.length) {
      const { name, grams = 0, inside } = box.list[box.next];
      box.next += 1;
      if (inside) open.push({ name, list: inside, next: 0, total: grams, found: [] });
      else box.total += grams;
      continue;
    }
    open.pop();
    if (open.length === 0) return box.found;
    const around = open[open.length - 1];
    around.total += box.total;
    if (box.found.length === 0 && box.total > maxGrams) box.found = [{ name: box.name, over: box.total - maxGrams }];
    around.found = [...around.found, ...box.found];
  }
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
