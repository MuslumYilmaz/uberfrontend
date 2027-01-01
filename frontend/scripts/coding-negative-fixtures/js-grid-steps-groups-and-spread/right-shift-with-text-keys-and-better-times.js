// Right: turns by swapping the two parts of the direction, uses shift() with a Set of texts, and looks again at tiles that get a better time.
function driveCar(mat, start, steps) {
  const directions = { up: [-1, 0], down: [1, 0], left: [0, -1], right: [0, 1] };
  let [rowStep, columnStep] = directions[start.facing];
  let row = start.row;
  let column = start.column;
  let bumps = 0;
  for (const step of steps.split('')) {
    if (step === '<') [rowStep, columnStep] = [-columnStep, rowStep];
    if (step === '>') [rowStep, columnStep] = [columnStep, -rowStep];
    if (step !== '^') continue;
    const inside = row + rowStep >= 0 && row + rowStep < mat.length && column + columnStep >= 0 && column + columnStep < mat[0].length;
    if (!inside || mat[row + rowStep][column + columnStep] === '#') {
      bumps += 1;
      continue;
    }
    row += rowStep;
    column += columnStep;
  }
  const facing = Object.keys(directions).find((name) => directions[name][0] === rowStep && directions[name][1] === columnStep);
  return { bumps, facing, column, row };
}

function colorPatches(mat) {
  const seen = new Set();
  const colors = [];
  const answers = [];
  mat.forEach((colorsOfRow, firstRow) => {
    colorsOfRow.forEach((color, firstColumn) => {
      if (seen.has(`${firstRow},${firstColumn}`)) return;
      let size = 0;
      const queue = [[firstRow, firstColumn]];
      seen.add(`${firstRow},${firstColumn}`);
      while (queue.length) {
        const [row, column] = queue.shift();
        size += 1;
        [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]].forEach(([r, c]) => {
          if (r < 0 || c < 0 || r >= mat.length || c >= colorsOfRow.length) return;
          if (mat[r][c] !== color || seen.has(`${r},${c}`)) return;
          seen.add(`${r},${c}`);
          queue.push([r, c]);
        });
      }
      if (!colors.includes(color)) {
        colors.push(color);
        answers.push({ color, patches: 0, largest: 0 });
      }
      const answer = answers[colors.indexOf(color)];
      answer.patches += 1;
      if (size > answer.largest) answer.largest = size;
    });
  });
  return answers;
}

function soakTimes(mat, cups) {
  const times = Array.from(mat, (row) => Array.from(row, () => Infinity));
  const again = cups.map((cup) => ({ ...cup, time: 0 }));
  while (again.length > 0) {
    const { row, column, time } = again.pop();
    if (time >= times[row][column]) continue;
    times[row][column] = time;
    for (const [r, c] of [[row - 1, column], [row + 1, column], [row, column - 1], [row, column + 1]]) {
      const tile = mat[r]?.[c];
      if (tile === '.') again.push({ row: r, column: c, time: time + 1 });
      if (tile === '~') again.push({ row: r, column: c, time: time + 2 });
    }
  }
  return times.map((row) => row.map((time) => (Number.isFinite(time) ? time : null)));
}

const playMat = { driveCar, colorPatches, soakTimes };
export default playMat;
