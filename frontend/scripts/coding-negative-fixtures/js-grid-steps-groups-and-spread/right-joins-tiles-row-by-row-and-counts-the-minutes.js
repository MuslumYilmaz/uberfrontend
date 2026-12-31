// Right: joins the tiles with a leader for each group, and simulates the juice minute by minute.
function driveCar(mat, start, steps) {
  const names = 'up right down left'.split(' ');
  const move = (car, step) => {
    const side = names.indexOf(car.facing);
    if (step === '<') return { ...car, facing: names.at(side - 1) };
    if (step === '>') return { ...car, facing: names[side + 1] ?? 'up' };
    const row = car.row + [-1, 0, 1, 0][side];
    const column = car.column + [0, 1, 0, -1][side];
    const free = mat[row] !== undefined && mat[row].charAt(column) === '.';
    return free ? { ...car, row, column } : { ...car, bumps: car.bumps + 1 };
  };
  return Array.from(steps).reduce(move, { ...start, bumps: 0 });
}

function colorPatches(mat) {
  if (mat.length === 0) return [];
  const width = mat[0].length;
  const tiles = mat.flat();
  const leader = tiles.map((_, tile) => tile);
  const find = (tile) => {
    while (leader[tile] !== tile) {
      leader[tile] = leader[leader[tile]];
      tile = leader[tile];
    }
    return tile;
  };
  tiles.forEach((color, tile) => {
    if (tile % width > 0 && tiles[tile - 1] === color) leader[find(tile)] = find(tile - 1);
    if (tile >= width && tiles[tile - width] === color) leader[find(tile)] = find(tile - width);
  });
  const sizes = new Map();
  tiles.forEach((_, tile) => sizes.set(find(tile), (sizes.get(find(tile)) ?? 0) + 1));
  const sizesOf = new Map(tiles.map((color) => [color, []]));
  for (const [tile, size] of sizes) sizesOf.get(tiles[tile]).push(size);
  return [...sizesOf].map(([color, list]) => ({ color, patches: list.length, largest: list.reduce((a, b) => Math.max(a, b)) }));
}

function soakTimes(mat, cups) {
  const times = [];
  for (const row of mat) times.push(new Array(row.length).fill(null));
  cups.forEach(({ row, column }) => { times[row][column] = 0; });
  const wetBefore = (row, column, minute) => {
    const time = times[row]?.[column];
    return time !== undefined && time !== null && time <= minute;
  };
  // Even when every tile is wool, the juice needs at most two minutes for each of them.
  const last = 2 * mat.length * (mat[0] ?? '').length;
  for (let minute = 1; minute <= last; minute += 1) {
    for (let row = 0; row < mat.length; row += 1) {
      for (let column = 0; column < mat[row].length; column += 1) {
        if (times[row][column] !== null || mat[row][column] === '#') continue;
        const since = mat[row][column] === '~' ? minute - 2 : minute - 1;
        if (wetBefore(row - 1, column, since) || wetBefore(row + 1, column, since) || wetBefore(row, column - 1, since) || wetBefore(row, column + 1, since)) {
          times[row][column] = minute;
        }
      }
    }
  }
  return times;
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
