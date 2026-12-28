// Right: adds up half points as whole numbers and divides at the end.
export default function topAverage(rounds) {
  const halves = new Map();
  const played = new Map();
  for (const [team, points] of rounds) {
    halves.set(team, (halves.get(team) ?? 0) + points * 2);
    played.set(team, (played.get(team) ?? 0) + 1);
  }

  let best;
  for (const [team, total] of halves) {
    const average = total / (2 * played.get(team));
    if (best === undefined || average > best) {
      best = average;
    }
  }
  return best ?? null;
}
