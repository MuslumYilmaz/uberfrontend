// Wrong: a draw is judged by the numbers in the fields, and not by those of the running game
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];

export function lineThrough(board, row, column, need) {
  return DIRECTIONS.flatMap(([down, right]) => {
    const line = [[row, column]];
    for (const way of [-1, 1]) {
      for (let step = way; board[row + step * down]?.[column + step * right] === board[row][column]; step += way) {
        line.push([row + step * down, column + step * right]);
      }
    }
    return line.length >= need ? line : [];
  });
}

export function setUpLineGame(page) {
  const form = page.querySelector('.settings');
  const board = page.querySelector('.board');
  const problem = page.querySelector('.problem');
  const score = { shell: 0, pebble: 0, draw: 0 };
  const names = { shell: 'Shells', pebble: 'Pebbles' };
  let columns, need, grid, moves, end, marks;

  const turn = () => (moves.length % 2 ? 'pebble' : 'shell');

  function draw() {
    const pieces = grid.flat();
    Array.from(board.children).forEach((cell, i) => {
      cell.className = pieces[i] ?? '';
      if (marks.includes(i)) cell.classList.add('line');
      cell.setAttribute('aria-label', `Row ${Math.floor(i / columns) + 1}, column ${(i % columns) + 1}, ${pieces[i] ?? 'empty'}`);
    });
    let text = `${names[turn()]} play next.`;
    if (end === 'draw') text = 'Nobody wins. The board is full.';
    else if (end) text = `${names[end]} win.`;
    page.querySelector('.status').textContent = text;
    page.querySelector('.score').textContent = `Shells ${score.shell}, Pebbles ${score.pebble}, draws ${score.draw}`;
  }

  function submit() {
    const [rows, cols, inLine] = ['rows', 'columns', 'need'].map((id) => Number(form.elements[id].value));
    const ok = (n, max) => Number.isInteger(n) && n >= 3 && n <= max;
    if (!ok(rows, 10) || !ok(cols, 10)) {
      problem.textContent = 'Rows and columns: whole numbers from 3 to 10.';
      return;
    }
    if (!ok(inLine, Math.max(rows, cols))) {
      problem.textContent = `Pieces in a line: a whole number from 3 to ${Math.max(rows, cols)}.`;
      return;
    }
    problem.textContent = '';
    columns = cols;
    need = inLine;
    grid = Array.from({ length: rows }, () => Array(cols).fill(null));
    moves = [];
    end = null;
    marks = [];
    board.style.setProperty('--columns', cols);
    board.replaceChildren(...Array.from({ length: rows * cols }, () => {
      const button = document.createElement('button');
      button.type = 'button';
      return button;
    }));
    draw();
  }

  board.addEventListener('click', (event) => {
    const i = Array.from(board.children).indexOf(event.target.closest('button'));
    if (i < 0 || end) return;
    const r = Math.floor(i / columns);
    const c = i % columns;
    if (grid[r][c]) return;
    const player = turn();
    grid[r][c] = player;
    moves.push([r, c]);
    marks = lineThrough(grid, r, c, need).map(([y, x]) => y * columns + x);
    if (marks.length) end = player;
    // WRONG: the size comes from the fields
    else if (moves.length === Number(form.elements.rows.value) * Number(form.elements.columns.value)) end = 'draw';
    if (end) score[end] += 1;
    draw();
  });
  page.querySelector('.take-back').addEventListener('click', () => {
    if (!moves.length) return;
    const [r, c] = moves.pop();
    grid[r][c] = null;
    if (end) score[end] -= 1;
    end = null;
    marks = [];
    draw();
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    submit();
  });
  submit();
}
