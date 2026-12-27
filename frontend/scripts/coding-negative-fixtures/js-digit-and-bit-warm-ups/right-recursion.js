// Right: every function calls itself. A size gets all its factors 11 first and then its factors 2, so none comes twice. The list of steps gets one step shorter with every call.
function singleLamps(lamps, litBefore = false) {
  if (lamps === 0) return 0;
  const lit = lamps % 2 === 1;
  const rest = Math.floor(lamps / 2);
  const alone = lit && !litBefore && rest % 2 === 0;
  return (alone ? 1 : 0) + singleLamps(rest, lit);
}

const magnetsOf = (digit) => ({ 1: 5, 4: 9, 7: 7, 8: 13, 2: 11, 3: 11, 5: 11 }[digit] ?? 12);

function digitToTakeDown(boardNumber, magnets) {
  const text = String(boardNumber);
  const first = Number(text[0]);
  const later = text.length === 1 ? null : digitToTakeDown(text.slice(1), magnets);
  if (magnetsOf(first) < magnets) return later;
  return later === null || magnetsOf(first) <= magnetsOf(later) ? first : later;
}

function wiresToRemove(size, cable = 1, mayUse11 = true) {
  if (cable > size) return size;
  const with11 = mayUse11 ? wiresToRemove(size, cable * 11) : size;
  return Math.min(size - cable, with11, wiresToRemove(size, cable * 2, false));
}

function counterShows(start, [step, ...laterSteps]) {
  if (start < 0) return counterShows(start + 100, step === undefined ? [] : [step, ...laterSteps]);
  if (start > 99) return counterShows(start % 100, step === undefined ? [] : [step, ...laterSteps]);
  if (step === undefined) return start;
  const [sign, ...digits] = step;
  const number = Number(digits.join(''));
  const next = sign === '+' ? start + number : sign === '-' ? start - number : start * number;
  return counterShows(next, laterSteps);
}

const stageCrew = { singleLamps, digitToTakeDown, wiresToRemove, counterShows };
export default stageCrew;
