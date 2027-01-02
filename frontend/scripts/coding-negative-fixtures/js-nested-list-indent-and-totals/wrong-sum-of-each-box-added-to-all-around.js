// Wrong: The sum of the things in each box is added to every box around it, which takes too long when each level holds a thing.
// Fails: finds the right box in a load with 50,000 levels and one thing on each of them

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
  const boxes = [];
  const stack = [];
  const add = (list, around) => {
    for (let i = list.length - 1; i >= 0; i -= 1) {
      if (list[i].inside) stack.push([list[i], around]);
    }
  };
  add(load, null);
  while (stack.length > 0) {
    const [entry, around] = stack.pop();
    let things = 0;
    for (const inner of entry.inside) {
      if (!inner.inside) things += inner.grams || 0;
    }
    const box = {
      name: entry.name,
      around,
      things,
      fromThings: 0,
      fromBoxes: entry.grams || 0,
      heavyInside: false,
    };
    boxes.push(box);
    add(entry.inside, box);
  }

  for (const box of boxes) {
    if (box.things === 0) continue;
    for (let outer = box; outer; outer = outer.around) outer.fromThings += box.things;
  }

  const result = [];
  for (let i = boxes.length - 1; i >= 0; i -= 1) {
    const box = boxes[i];
    const total = box.fromBoxes + box.fromThings;
    const heavy = total > maxGrams;
    if (heavy && !box.heavyInside) result.push({ name: box.name, over: total - maxGrams });
    if (box.around) {
      box.around.fromBoxes += box.fromBoxes;
      if (heavy) box.around.heavyInside = true;
    }
  }
  return result.reverse();
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
