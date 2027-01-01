// Right: each call returns a list of lines, and the walk for the heavy boxes puts every box on the stack twice.
function packingLines(load, levels = Infinity) {
  const pack = (list, level) => {
    const parts = list.map((entry) => {
      const own = entry.grams === undefined ? 0 : entry.grams;
      if (!('inside' in entry)) return { things: 1, entries: 1, grams: own, lines: [`${entry.name} ${own} g`] };
      const held = pack(entry.inside, level + 1);
      const grams = own + held.grams;
      const count = entry.inside.length === 0 ? 'empty' : held.things;
      const more = level === levels && held.entries > 0 ? [`... ${held.entries} more`] : held.lines;
      return { things: held.things, entries: held.entries + 1, grams, lines: [`${entry.name} [${count}] ${grams} g`, ...more.map((line) => `  ${line}`)] };
    });
    const sum = (key) => parts.reduce((total, part) => total + part[key], 0);
    return { things: sum('things'), entries: sum('entries'), grams: sum('grams'), lines: level > levels ? [] : parts.flatMap((part) => part.lines) };
  };
  const { entries, lines } = pack(load, 1);
  return levels === 0 && entries > 0 ? [`... ${entries} more`] : lines;
}

function boxesToRepack(load, maxGrams) {
  const result = [];
  const sums = [{ total: 0, heavy: false }];
  const steps = [];
  const add = (list) => {
    for (let n = list.length - 1; n >= 0; n -= 1) steps.push({ entry: list[n], done: false });
  };
  add(load);
  while (steps.length > 0) {
    const step = steps.pop();
    const { entry } = step;
    if (!step.done) {
      sums.push({ total: entry.grams || 0, heavy: false });
      steps.push({ entry, done: true });
      if (entry.inside) add(entry.inside);
      continue;
    }
    const { total, heavy } = sums.pop();
    const tooHeavy = Array.isArray(entry.inside) && total > maxGrams;
    if (tooHeavy && !heavy) result.push({ name: entry.name, over: total - maxGrams });
    sums.at(-1).total += total;
    sums.at(-1).heavy ||= tooHeavy;
  }
  return result;
}

const theatreLoad = { packingLines, boxesToRepack };
export default theatreLoad;
