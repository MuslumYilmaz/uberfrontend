// Wrong: A box that was seen before is not entered again, so the heavy boxes in it are listed only once.
// Fails: counts an object at every place where it stands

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
  const result = [];
  const seen = new Map();
  const open = [{ entry: { inside: load }, next: 0, total: 0, holds: false }];
  const report = (box) => result.push({ name: box.entry.name, over: box.total - maxGrams });

  while (open.length > 0) {
    const box = open[open.length - 1];
    if (box.next < box.entry.inside.length) {
      const entry = box.entry.inside[box.next];
      box.next += 1;
      if (!entry.inside) {
        box.total += entry.grams ?? 0;
        continue;
      }
      const known = seen.get(entry);
      if (known) {
        box.total += known.total;
        if (known.total > maxGrams) {
          box.holds = true;
          if (!known.holds) report(known);
        }
        continue;
      }
      open.push({ entry, next: 0, total: entry.grams ?? 0, holds: false });
      continue;
    }

    open.pop();
    const around = open[open.length - 1];
    if (!around) break;
    if (box.total > maxGrams) {
      if (!box.holds) report(box);
      around.holds = true;
    }
    around.total += box.total;
    seen.set(box.entry, box);
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
