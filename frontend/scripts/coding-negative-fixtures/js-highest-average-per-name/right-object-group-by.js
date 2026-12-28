// Right: groups the pairs with Object.groupBy, whose result has no prototype.
const mean = (group) => group.reduce((total, [, points]) => total + points, 0) / group.length;

export default (rounds) => {
  const groups = Object.values(Object.groupBy(rounds, (round) => round[0]));
  return groups.length ? Math.max(...groups.map(mean)) : null;
};
