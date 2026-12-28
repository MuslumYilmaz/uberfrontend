// Right: the first call takes about a third of a second, as on a slow computer: it makes a million products, again and again. Every later call only searches in the finished list. The counter also works out only once what a step does with each of the 100 numbers on the wheels.
let sizes = null;
const makeSizes = () => {
  const all = new Set();
  const end = performance.now() + 250;
  do {
    for (let twos = 0; twos < 1000; twos += 1) {
      for (let elevens = 0; elevens < 1000; elevens += 1) all.add(2 ** twos * 11 ** elevens);
    }
  } while (performance.now() < end);
  return [...all].filter((cable) => cable <= 5e15).sort((a, b) => a - b);
};

const wiresToRemove = (size) => {
  sizes ??= makeSizes();
  let low = 0;
  let high = sizes.length - 1;
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (sizes[middle] <= size) low = middle;
    else high = middle - 1;
  }
  return size - sizes[low];
};

const singleLamps = (lamps) => {
  const line = `0${lamps.toString(2)}0`;
  let count = 0;
  for (let at = line.indexOf('010'); at >= 0; at = line.indexOf('010', at + 1)) count += 1;
  return count;
};

const known = new Map();
const digitToTakeDown = (boardNumber, magnets) => {
  const key = String(boardNumber);
  if (!known.has(key)) {
    // For every number of magnets the first digit that has it.
    const first = new Array(21).fill(null);
    for (const digit of key) {
      const has = parseInt('C5BB9BC7DC'[digit], 16);
      first[has] ??= Number(digit);
    }
    known.set(key, first);
  }
  return known.get(key).slice(magnets).find((digit) => digit !== null) ?? null;
};

const effects = new Map();
const effectOf = (step) => {
  if (!effects.has(step)) {
    const number = Number(step.slice(1));
    const on = { '+': (n) => n + number, '-': (n) => n - number + 100, x: (n) => n * number }[step[0]];
    effects.set(step, Array.from({ length: 100 }, (_, n) => on(n) % 100));
  }
  return effects.get(step);
};
const counterShows = (start, steps) => steps.reduce((shown, step) => effectOf(step)[shown], (start + 1000) % 100);

export default { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
