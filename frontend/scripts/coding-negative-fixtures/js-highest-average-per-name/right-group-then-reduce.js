// Right: groups the points by team first and reduces every group afterwards (approach 2).
function average(numbers) {
  const sum = numbers.reduce((total, value) => total + value, 0);
  return sum / numbers.length;
}

export default function topAverage(rounds) {
  // Team -> all of its points, one number per round.
  const pointsByTeam = new Map();
  for (const [team, points] of rounds) {
    const numbers = pointsByTeam.get(team);
    if (numbers) {
      numbers.push(points);
    } else {
      pointsByTeam.set(team, [points]);
    }
  }

  if (pointsByTeam.size === 0) {
    return null;
  }

  const averages = [...pointsByTeam.values()].map((numbers) => average(numbers));
  return averages.reduce((highest, value) => Math.max(highest, value));
}
