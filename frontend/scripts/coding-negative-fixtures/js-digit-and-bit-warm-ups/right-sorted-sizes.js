// Right: splits the lamps into two halves for the 32-bit operators and also looks across the cut, and makes the sizes in ascending order with two positions.
const HALF = 2 ** 27;

function singleLamps(lamps) {
  const right = lamps % HALF;
  const left = Math.floor(lamps / HALF);
  const isLit = (place) => (place < 0 || place > 53 ? 0 : place < 27 ? (right >> place) & 1 : (left >> (place - 27)) & 1);
  let count = 0;
  for (let place = 0; place < 54; place += 1) {
    if (isLit(place) && !(isLit(place - 1) | isLit(place + 1))) count += 1;
  }
  return count;
}

function digitToTakeDown(boardNumber, magnets) {
  const text = String(boardNumber);
  let best = null;
  // Goes through the ten digits in the order of their magnets, not through the number.
  for (const [has, digits] of [[13, '8'], [12, '069'], [11, '235'], [9, '4'], [7, '7'], [5, '1']]) {
    if (has < magnets) break;
    const places = [...digits].map((digit) => text.indexOf(digit)).filter((place) => place >= 0);
    if (places.length > 0) best = Number(text[Math.min(...places)]);
  }
  return best;
}

function wiresToRemove(size) {
  const cables = [1];
  let next2 = 0;
  let next11 = 0;
  while (true) {
    const cable = Math.min(cables[next2] * 2, cables[next11] * 11);
    if (cable > size) return size - cables[cables.length - 1];
    if (cable === cables[next2] * 2) next2 += 1;
    if (cable === cables[next11] * 11) next11 += 1;
    cables.push(cable);
  }
}

function counterShows(start, steps) {
  let shown = (start + 1000) % 100;
  for (const step of steps) {
    const number = +step.slice(1);
    if (step.startsWith('x')) shown = (shown * number) % 100;
    else shown = (shown + (step.startsWith('+') ? number : 100 - number)) % 100;
  }
  return shown;
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
