// Right: compares two teams by multiplying across and divides only for the best one.
export default function topAverage(rounds) {
  const totals = new Map();
  for (const [team, points] of rounds) {
    const total = totals.get(team) || { sum: 0, count: 0 };
    totals.set(team, { sum: total.sum + points, count: total.count + 1 });
  }

  let best = null;
  for (const total of totals.values()) {
    if (best === null || total.sum * best.count > best.sum * total.count) {
      best = total;
    }
  }
  return best && best.sum / best.count;
}
