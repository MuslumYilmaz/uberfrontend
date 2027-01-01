// Wrong: after the end of a game, Tab reaches no cell, because the whole board is inert
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];

export function lineThrough(board, row, column, need) {
  return DIRECTIONS.flatMap(([down, right]) => {
    const line = [
      ...walk(board, row, column, -down, -right).reverse(),
      [row, column],
      ...walk(board, row, column, down, right),
    ];
    return line.length >= need ? line : [];
  });
}

function walk(board, row, column, down, right) {
  const piece = board[row][column];
  const places = [];
  let r = row + down;
  let c = column + right;
  while (board[r]?.[c] === piece) {
    places.push([r, c]);
    r += down;
    c += right;
  }
  return places;
}

const PLAYERS = ['shell', 'pebble'];
const NAMES = { shell: 'Shells', pebble: 'Pebbles' };

export function setUpLineGame(page) {
  const form = page.querySelector('.settings');
  const problemLine = page.querySelector('.problem');
  const statusLine = page.querySelector('.status');
  const board = page.querySelector('.board');
  const scoreLine = page.querySelector('.score');
  const score = { shell: 0, pebble: 0, draw: 0 };
  let game;

  function startGame({ rows, columns, need }) {
    game = { columns, need, pieces: Array.from({ length: rows }, () => Array(columns).fill(null)), moves: [], line: [], end: null };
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

  const nextPlayer = () => PLAYERS[game.moves.length % 2];
  const placeOf = (index) => [Math.floor(index / game.columns), index % game.columns];

  function putPiece(row, column) {
    if (game.end || game.pieces[row][column]) return;
    const player = nextPlayer();
    game.pieces[row][column] = player;
    game.moves.push([row, column]);
    game.line = lineThrough(game.pieces, row, column, game.need);
    if (game.line.length > 0) game.end = player;
    else if (game.moves.length === board.children.length) game.end = 'draw';
    if (game.end) score[game.end] += 1;
    draw();
  }

  function takeBack() {
    if (game.moves.length === 0) return;
    const [row, column] = game.moves.pop();
    game.pieces[row][column] = null;
    if (game.end) score[game.end] -= 1;
    game.end = null;
    game.line = [];
    draw();
  }

  function draw() {
    Array.from(board.children).forEach((cell, index) => {
      const [row, column] = placeOf(index);
      const piece = game.pieces[row][column];
      cell.className = piece ?? '';
      cell.setAttribute('aria-label', `Row ${row + 1}, column ${column + 1}, ${piece ?? 'empty'}`);
    });
    for (const [row, column] of game.line) board.children[row * game.columns + column].classList.add('line');
    board.inert = Boolean(game.end);
    if (game.end === 'draw') statusLine.textContent = 'Nobody wins. The board is full.';
    else if (game.end) statusLine.textContent = `${NAMES[game.end]} win.`;
    else statusLine.textContent = `${NAMES[nextPlayer()]} play next.`;
    scoreLine.textContent = `Shells ${score.shell}, Pebbles ${score.pebble}, draws ${score.draw}`;
  }

  function readNumbers() {
    const [rows, columns, need] = ['rows', 'columns', 'need'].map((name) => Number(form.elements[name].value));
    return { rows, columns, need };
  }

  board.addEventListener('click', (event) => {
    const index = Array.from(board.children).indexOf(event.target.closest('button'));
    if (index >= 0) putPiece(...placeOf(index));
  });
  page.querySelector('.take-back').addEventListener('click', takeBack);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const numbers = readNumbers();
    problemLine.textContent = problemWith(numbers);
    if (!problemLine.textContent) startGame(numbers);
  });
  startGame(readNumbers());
}

function problemWith({ rows, columns, need }) {
  const isWholeUpTo = (number, most) => Number.isInteger(number) && number >= 3 && number <= most;
  if (!isWholeUpTo(rows, 10) || !isWholeUpTo(columns, 10)) return 'Rows and columns: whole numbers from 3 to 10.';
  const longest = Math.max(rows, columns);
  return isWholeUpTo(need, longest) ? '' : `Pieces in a line: a whole number from 3 to ${longest}.`;
}