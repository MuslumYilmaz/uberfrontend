// Wrong: calls itself for each level, and the call stack is full long before 100,000 levels.
// Fails: finds the right box in a load with up to 10,000 levels
// Fails: finds the right box in a load with 100,000 levels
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
  const result = [];
  function weigh(list) {
    const sums = { total: 0, heavy: false };
    for (const { name, grams = 0, inside } of list) {
      const held = inside ? weigh(inside) : { total: 0, heavy: false };
      const total = grams + held.total;
      const heavy = inside !== undefined && total > maxGrams;
      if (heavy && !held.heavy) result.push({ name, over: total - maxGrams });
      sums.total += total;
      sums.heavy ||= heavy;
    }
    return sums;
  }
  weigh(load);
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
