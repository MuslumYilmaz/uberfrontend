// Right: turns the sign of every average and looks for the lowest number.
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) ?? { sum: 0, count: 0 };
    total.sum += points;
    total.count += 1;
    totals.set(team, total);
  }

  const opposite = Array.from(totals.values(), ({ sum, count }) => -sum / count).sort((a, b) => a - b);
  return opposite.length > 0 ? 0 - opposite[0] : null;
}
