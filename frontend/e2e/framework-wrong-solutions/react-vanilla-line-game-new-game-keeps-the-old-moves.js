// Wrong: New game keeps the moves of the old game, so Take back reaches into it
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
  const history = []; // WRONG: never emptied for a new game
  let columns, need, pieces, turn, end, marks;

  function draw() {
    Array.from(board.children).forEach((cell, i) => {
      cell.className = pieces[i] ?? '';
      if (marks.includes(i)) cell.classList.add('line');
      cell.setAttribute('aria-label', `Row ${Math.floor(i / columns) + 1}, column ${(i % columns) + 1}, ${pieces[i] ?? 'empty'}`);
    });
    let text = `${names[turn]} play next.`;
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
    pieces = Array(rows * cols).fill(null);
    turn = 'shell';
    end = null;
    marks = [];
    board.style.setProperty('--columns', cols);
    board.replaceChildren(...pieces.map(() => {
      const button = document.createElement('button');
      button.type = 'button';
      return button;
    }));
    draw();
  }

  board.addEventListener('click', (event) => {
    const i = Array.from(board.children).indexOf(event.target.closest('button'));
    if (i < 0 || end || pieces[i]) return;
    pieces[i] = turn;
    history.push({ i, player: turn });
    const grid = [];
    for (let s = 0; s < pieces.length; s += columns) grid.push(pieces.slice(s, s + columns));
    marks = lineThrough(grid, Math.floor(i / columns), i % columns, need).map(([r, c]) => r * columns + c);
    if (marks.length) end = turn;
    else if (pieces.every(Boolean)) end = 'draw';
    if (end) score[end] += 1;
    turn = turn === 'shell' ? 'pebble' : 'shell';
    draw();
  });
  page.querySelector('.take-back').addEventListener('click', () => {
    const last = history.pop();
    if (!last) return;
    if (last.i < pieces.length) pieces[last.i] = null;
    turn = last.player;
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
