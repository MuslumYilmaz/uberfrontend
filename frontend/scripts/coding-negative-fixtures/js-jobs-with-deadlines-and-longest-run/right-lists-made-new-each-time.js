// Right: makes a new list of repairs in every step, and finds the longest repair and the best photo with reduce
const chooseRepairs = (repairs) => {
  let accepted = [];
  for (const repair of [...repairs].sort((a, b) => a.readyBy - b.readyBy)) {
    accepted = [...accepted, repair];
    const closing = accepted.reduce((sum, { hours }) => sum + hours, 0);
    if (closing <= repair.readyBy) continue;
    const longest = accepted.reduce((most, other) => (other.hours > most.hours ? other : most));
    accepted = accepted.filter((other) => other !== longest);
  }
  return accepted.map(({ name }) => name);
};

const bestPhoto = (street, gaps) => {
  const groups = new Map();
  street.forEach((color, house) => {
    if (!groups.has(color)) groups.set(color, []);
    const sizes = groups.get(color);
    if (street[house - 1] === color) sizes[sizes.length - 1] += 1;
    else sizes.push(1);
  });
  const mostDoors = (sizes) => {
    let doors = 0;
    return sizes.reduce((most, size, i) => {
      doors += size - (sizes[i - gaps - 1] ?? 0);
      return Math.max(most, doors);
    }, 0);
  };
  return [...groups].reduce((best, [color, sizes]) => {
    const doors = mostDoors(sizes);
    return doors > (best?.doors ?? 0) ? { color, doors } : best;
  }, null);
};

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
