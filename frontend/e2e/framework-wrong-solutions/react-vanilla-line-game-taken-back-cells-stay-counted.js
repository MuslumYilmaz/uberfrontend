// Wrong: the number of empty cells does not go up again with Take back, so the draw comes too early
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];

export function lineThrough(board, row, column, need) {
  const piece = board[row][column];
  return DIRECTIONS.flatMap(([down, right]) => {
    const line = [[row, column]];
    for (const way of [-1, 1]) {
      for (let step = way; board[row + step * down]?.[column + step * right] === piece; step += way) {
        line.push([row + step * down, column + step * right]);
      }
    }
    return line.length >= need ? line : [];
  });
}

const NAMES = { shell: 'Shells', pebble: 'Pebbles' };

export function setUpLineGame(page) {
  const form = page.querySelector('.settings');
  const problemLine = page.querySelector('.problem');
  const board = page.querySelector('.board');
  const score = { shell: 0, pebble: 0, draw: 0 };
  let game;

  const nextPlayer = () => (game.moves.length % 2 ? 'pebble' : 'shell');

  function draw() {
    Array.from(board.children).forEach((cell, index) => {
      const row = Math.floor(index / game.columns);
      const column = index % game.columns;
      const piece = game.pieces[row][column];
      cell.className = piece ?? '';
      cell.setAttribute('aria-label', `Row ${row + 1}, column ${column + 1}, ${piece ?? 'empty'}`);
    });
    for (const [row, column] of game.line) board.children[row * game.columns + column].classList.add('line');
    page.querySelector('.status').textContent =
      game.end === 'draw' ? 'Nobody wins. The board is full.'
      : game.end ? `${NAMES[game.end]} win.`
      : `${NAMES[nextPlayer()]} play next.`;
    page.querySelector('.score').textContent = `Shells ${score.shell}, Pebbles ${score.pebble}, draws ${score.draw}`;
  }

  function startGame({ rows, columns, need }) {
    game = {
      columns,
      need,
      free: rows * columns,
      pieces: Array.from({ length: rows }, () => Array(columns).fill(null)),
      moves: [],
      line: [],
      end: null,
    };
    board.style.setProperty('--columns', columns);
    board.replaceChildren(
      ...Array.from({ length: rows * columns }, () => {
        const cell = document.createElement('button');
        cell.type = 'button';
        return cell;
      }),
    );
    draw();
  }

  board.addEventListener('click', (event) => {
    const index = Array.from(board.children).indexOf(event.target.closest('button'));
    if (index < 0 || game.end) return;
    const row = Math.floor(index / game.columns);
    const column = index % game.columns;
    if (game.pieces[row][column]) return;
    const player = nextPlayer();
    game.pieces[row][column] = player;
    game.moves.push([row, column]);
    game.free -= 1;
    game.line = lineThrough(game.pieces, row, column, game.need);
    if (game.line.length > 0) game.end = player;
    else if (game.free <= 0) game.end = 'draw';
    if (game.end) score[game.end] += 1;
    draw();
  });

  page.querySelector('.take-back').addEventListener('click', () => {
    if (game.moves.length === 0) return;
    const [row, column] = game.moves.pop();
    game.pieces[row][column] = null;
    if (game.end) score[game.end] -= 1;
    game.end = null;
    game.line = [];
    draw();
  });

  const readNumbers = () => {
    const [rows, columns, need] = ['rows', 'columns', 'need'].map((name) => Number(form.elements[name].value));
    return { rows, columns, need };
  };

  function problemWith({ rows, columns, need }) {
    const ok = (n, most) => Number.isInteger(n) && n >= 3 && n <= most;
    if (!ok(rows, 10) || !ok(columns, 10)) return 'Rows and columns: whole numbers from 3 to 10.';
    const longest = Math.max(rows, columns);
    return ok(need, longest) ? '' : `Pieces in a line: a whole number from 3 to ${longest}.`;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const numbers = readNumbers();
    problemLine.textContent = problemWith(numbers);
    if (!problemLine.textContent) startGame(numbers);
  });

  startGame(readNumbers());
}
