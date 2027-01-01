// Wrong: The weight of each thing is added to every box around it, which takes too long for many things in a deep load.
// Fails: finds the right box in a load with 50,000 levels and many things at the bottom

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
    if (level === levels + 1 && sums.entries) lines.push(`${'  '.repeat(level - 1)}... ${sums.entries} more`);
    return sums;
  }
  pack(load, 1);
  return lines;
}

function boxesToRepack(load, maxGrams) {
  const boxes = [];
  const waiting = load.map((entry) => ({ entry, around: null }));
  while (waiting.length) {
    const { entry, around } = waiting.pop();
    const grams = entry.grams ?? 0;
    if (!entry.inside) {
      for (let box = around; box; box = box.around) box.things += grams;
      continue;
    }
    const box = { entry, around, boxes: grams, things: 0, holds: false };
    boxes.push(box);
    for (const child of entry.inside) waiting.push({ entry: child, around: box });
  }
  const result = [];
  for (let i = boxes.length - 1; i >= 0; i -= 1) {
    const box = boxes[i];
    const total = box.boxes + box.things;
    const heavy = total > maxGrams;
    if (heavy && !box.holds) result.push({ name: box.entry.name, over: total - maxGrams });
    if (box.around) {
      box.around.boxes += box.boxes;
      if (heavy) box.around.holds = true;
    }
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
