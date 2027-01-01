// Wrong: takes the entries out of the list of the caller.
// Fails: leaves out a box that weighs exactly maxGrams
// Fails: lists the inner box and not the boxes around it
// Fails: lists every inner box of a box that holds several of them
// Fails: keeps boxes with the same name apart
// Fails: counts an object at every place where it stands
// Fails: does not change the load while it looks for heavy boxes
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

function boxesToRepack(load, maxGrams) {
  const parents = new Map();
  const order = [];
  const waiting = load;
  while (waiting.length > 0) {
    const entry = waiting.pop();
    const row = { entry, total: entry.grams ?? 0, heavy: false, around: parents.get(entry)?.pop() };
    order.push(row);
    for (const inner of entry.inside ?? []) {
      if (!parents.has(inner)) parents.set(inner, []);
      parents.get(inner).push(row);
      waiting.push(inner);
    }
  }
  const result = [];
  for (const { entry, total, heavy, around } of { *[Symbol.iterator]() { for (let n = order.length - 1; n >= 0; n -= 1) yield order[n]; } }) {
    const tooHeavy = entry.inside !== undefined && total > maxGrams;
    if (tooHeavy && !heavy) result.push({ name: entry.name, over: total - maxGrams });
    if (around) {
      around.total += total;
      around.heavy ||= tooHeavy;
    }
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
