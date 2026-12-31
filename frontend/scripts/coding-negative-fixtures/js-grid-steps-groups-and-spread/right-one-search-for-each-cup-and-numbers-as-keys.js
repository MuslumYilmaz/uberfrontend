// Right: uses one number for each tile, and takes the smallest time over a search for every single cup.
// Up, right, down, left. Each side is written as [rows, columns].
const SIDES = [[-1, 0], [0, 1], [1, 0], [0, -1]];

const FACINGS = ['up', 'right', 'down', 'left'];

function driveCar(mat, start, steps) {
  let { row, column } = start;
  let side = FACINGS.indexOf(start.facing);
  let bumps = 0;
  for (const step of steps) {
    if (step === '>') {
      side = (side + 1) % 4;
    } else if (step === '<') {
      side = (side + 3) % 4; // three turns to the right are one turn to the left
    } else {
      const [rows, columns] = SIDES[side];
      // Outside of the mat, this reads undefined. That is not a free tile.
      if (mat[row + rows]?.[column + columns] === '.') {
        row += rows;
        column += columns;
      } else {
        bumps += 1;
      }
    }
  }
  return { row, column, facing: FACINGS[side], bumps };
}

function colorPatches(mat) {
  const width = mat[0]?.length ?? 0;
  const waiting = new Set(Array.from({ length: mat.length * width }, (_, tile) => tile));
  const found = [];
  for (const first of waiting) {
    const color = mat[Math.floor(first / width)][first % width];
    let size = 0;
    let edge = [first];
    waiting.delete(first);
    while (edge.length > 0) {
      size += edge.length;
      const next = [];
      for (const tile of edge) {
        const sides = [tile - width, tile + width];
        if (tile % width > 0) sides.push(tile - 1);
        if (tile % width < width - 1) sides.push(tile + 1);
        for (const side of sides) {
          if (waiting.has(side) && mat[Math.floor(side / width)][side % width] === color) {
            waiting.delete(side);
            next.push(side);
          }
        }
      }
      edge = next;
    }
    const known = found.find((entry) => entry.color === color);
    if (known) {
      known.patches += 1;
      known.largest = Math.max(known.largest, size);
    } else {
      found.push({ color, patches: 1, largest: size });
    }
  }
  return found;
}

function minutesFrom(mat, cup) {
  const times = mat.map((row) => [...row].map(() => Infinity));
  times[cup.row][cup.column] = 0;
  const open = [cup];
  while (open.length > 0) {
    open.sort((a, b) => times[b.row][b.column] - times[a.row][a.column]);
    const { row, column } = open.pop();
    for (const [rows, columns] of SIDES) {
      const next = { row: row + rows, column: column + columns };
      const tile = mat[next.row]?.[next.column] ?? '#';
      if (tile === '#') continue;
      const time = times[row][column] + { '.': 1, '~': 2 }[tile];
      if (time >= times[next.row][next.column]) continue;
      times[next.row][next.column] = time;
      open.push(next);
    }
  }
  return times;
}

function soakTimes(mat, cups) {
  const all = cups.map((cup) => minutesFrom(mat, cup));
  return mat.map((row, r) => [...row].map((_, c) => {
    const time = Math.min(...all.map((times) => times[r][c]));
    return time === Infinity ? null : time;
  }));
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
