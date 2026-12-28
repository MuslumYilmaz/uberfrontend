// Wrong: joins the name and the points with a comma and splits them again, although a name can hold a comma.
// Fails: takes any text as the name of a team
export default function topAverage(rounds) {
  const totals = new Map();
  for (const line of rounds.map((round) => round.join(','))) {
    const [team, points] = line.split(',');
    const { sum, count } = totals.get(team) ?? { sum: 0, count: 0 };
    totals.set(team, { sum: sum + Number(points), count: count + 1 });
  }
  const averages = [...totals.values()].map(({ sum, count }) => sum / count);
  return averages.length ? Math.max(...averages) : null;
}
