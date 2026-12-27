// Right: writes one formula with a pair of brackets for every step and lets the engine calculate it with BigInt.
const singleLamps = (lamps) => {
  let count = 0;
  for (let place = 1; place <= lamps; place *= 2) {
    // The three lamps around this place, as a number from 0 to 7.
    const three = Math.floor(lamps / (place / 2)) % 8;
    if (three === 2 || three === 2.5) count += 1;
  }
  return count;
};

const digitToTakeDown = (boardNumber, magnets) => [...String(boardNumber)].map(Number)
  .map((digit) => [[12, 5, 11, 11, 9, 11, 12, 7, 13, 12].at(digit), digit])
  .sort(([a], [b]) => a - b) // equal ones stay in their order
  .find(([has]) => has >= magnets)?.[1] ?? null;

const wiresToRemove = (size) => {
  const cables = [];
  for (let twos = 0; twos <= 52; twos += 1) {
    for (let elevens = 0; elevens <= 15; elevens += 1) cables.push(2 ** twos * 11 ** elevens);
  }
  return Math.min(...cables.filter((cable) => cable <= size).map((cable) => size - cable));
};

const counterShows = (start, steps) => {
  let formula = `${start}n`;
  for (const step of steps) formula = `(${formula} ${step[0] === 'x' ? '*' : step[0]} ${step.slice(1)}n)`;
  return new Function(`return Number((${formula} % 100n + 100n) % 100n);`)();
};

export default { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
