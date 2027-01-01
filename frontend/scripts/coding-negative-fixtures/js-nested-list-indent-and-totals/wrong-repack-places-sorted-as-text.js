// Wrong: The places of the boxes are sorted as text, so box 10 comes before box 2.
// Fails: has the same order as the lines

function packingLines(load, levels = Infinity) {
  const lines = [];
  function pack(list, level) {
    const sums = { things: 0, entries: 0, grams: 0 };
    for (const { name, grams = 0, inside } of list) {
      const place = lines.length;
      if (level <= levels) lines.push('');
      const held = pack(inside ?? [], level + 1);
      const total = grams + held.grams;
      const note = inside ? ` [${inside.length ? held.things : 'empty'}]` : '';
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
  const boxes = [];
  const stack = [];
  const add = (list, around, depth) => {
    for (let i = list.length - 1; i >= 0; i -= 1) stack.push({ entry: list[i], around, depth });
  };
  add(load, null, 1);
  while (stack.length) {
    const { entry, around, depth } = stack.pop();
    const grams = entry.grams ?? 0;
    if (!entry.inside) {
      if (around) around.total += grams;
      continue;
    }
    const box = { name: entry.name, total: grams, around, depth, number: boxes.length, heavy: false };
    boxes.push(box);
    add(entry.inside, box, depth + 1);
  }

  const found = [];
  for (const box of [...boxes].sort((a, b) => b.depth - a.depth)) {
    const tooHeavy = box.total > maxGrams;
    if (tooHeavy && !box.heavy) found.push(box.number);
    if (box.around) {
      box.around.total += box.total;
      if (tooHeavy) box.around.heavy = true;
    }
  }
  return found.sort().map((number) => ({ name: boxes[number].name, over: boxes[number].total - maxGrams }));
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
