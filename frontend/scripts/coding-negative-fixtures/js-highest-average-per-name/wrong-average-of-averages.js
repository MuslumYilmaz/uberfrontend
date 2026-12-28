// Wrong: makes one average for every run of rounds and then the average of these averages.
// Fails: finds the rounds of a team anywhere in the list
export default function topAverage(rounds) {
  const runs = [];
  for (const [team, points] of rounds) {
    const last = runs.at(-1);
    if (last?.team === team) last.scores.push(points);
    else runs.push({ team, scores: [points] });
  }
  const average = (numbers) => numbers.reduce((sum, number) => sum + number, 0) / numbers.length;
  const averagesOf = new Map();
  for (const { team, scores } of runs) {
    const averages = averagesOf.get(team) ?? [];
    averages.push(average(scores));
    averagesOf.set(team, averages);
  }
  const averages = [...averagesOf.values()].map(average);
  return averages.length ? Math.max(...averages) : null;
}
