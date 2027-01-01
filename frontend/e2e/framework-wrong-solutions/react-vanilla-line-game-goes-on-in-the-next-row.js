// Wrong: the board is one flat list, and nobody looks at the edge
/** One step across, down, and along the two diagonals, as [rows, columns]. */
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];

/**
 * Finds the winning lines through the piece at `row` and `column`. Both numbers start at 0.
 * Returns the places of all pieces in these lines, such as [[0, 1], [0, 2], [0, 3]], or an empty list.
 */
export function lineThrough(board, row, column, need) {
  const columns = board[0].length;
  const at = (cell) => board[Math.floor(cell / columns)]?.[cell % columns];
  const last = row * columns + column;
  return DIRECTIONS.flatMap(([down, right]) => {
    const step = down * columns + right;
    const line = [last];
    for (let cell = last - step; at(cell) === at(last); cell -= step) line.unshift(cell);
    for (let cell = last + step; at(cell) === at(last); cell += step) line.push(cell);
    return line.length >= need ? line.map((cell) => [Math.floor(cell / columns), cell % columns]) : [];
  });
}

/** The places after this one in one direction, as long as they have the same piece. */
function walk(board, row, column, down, right) {
  const piece = board[row][column];
  const places = [];
  let r = row + down;
  let c = column + right;
  // Outside the board, there is no row or no cell, so the walk ends there too.
  while (board[r]?.[c] === piece) {
    places.push([r, c]);
    r += down;
    c += right;
  }
  return places;
}

const PLAYERS = ['shell', 'pebble'];
const NAMES = { shell: 'Shells', pebble: 'Pebbles' };

/** Makes the game work. The page calls it once, with the element around everything. */
export function setUpLineGame(page) {
  const form = page.querySelector('.settings');
  const problemLine = page.querySelector('.problem');
  const statusLine = page.querySelector('.status');
  const board = page.querySelector('.board');
  const scoreLine = page.querySelector('.score');

  const score = { shell: 0, pebble: 0, draw: 0 };
  let game;

  function startGame({ rows, columns, need }) {
    game = {
      columns,
      need,
      pieces: Array.from({ length: rows }, () => Array(columns).fill(null)),
      moves: [], // the places of all pieces, the newest one last
      line: [], // the places that are marked
      end: null, // 'shell', 'pebble' or 'draw' when the game is over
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

  function nextPlayer() {
    return PLAYERS[game.moves.length % 2];
  }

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

  /** Writes the whole game into the page. The cells stay the same elements, so the focus stays too. */
  function draw() {
    Array.from(board.children).forEach((cell, index) => {
      const [row, column] = placeOf(index);
      const piece = game.pieces[row][column];
      cell.className = piece ?? '';
      cell.setAttribute('aria-label', `Row ${row + 1}, column ${column + 1}, ${piece ?? 'empty'}`);
    });
    for (const [row, column] of game.line) board.children[row * game.columns + column].classList.add('line');
    statusLine.textContent = statusText();
    scoreLine.textContent = `Shells ${score.shell}, Pebbles ${score.pebble}, draws ${score.draw}`;
  }

  function placeOf(index) {
    return [Math.floor(index / game.columns), index % game.columns];
  }

  function statusText() {
    if (game.end === 'draw') return 'Nobody wins. The board is full.';
    if (game.end) return `${NAMES[game.end]} win.`;
    return `${NAMES[nextPlayer()]} play next.`;
  }

  /** The three numbers from the form. An empty field gives 0, which is too small for every field. */
  function readNumbers() {
    const [rows, columns, need] = ['rows', 'columns', 'need'].map((name) => Number(form.elements[name].value));
    return { rows, columns, need };
  }

  // These three listeners stay for all games.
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

/** Says what is wrong with the numbers, or returns an empty text. */
function problemWith({ rows, columns, need }) {
  const isWholeUpTo = (number, most) => Number.isInteger(number) && number >= 3 && number <= most;
  if (!isWholeUpTo(rows, 10) || !isWholeUpTo(columns, 10)) return 'Rows and columns: whole numbers from 3 to 10.';
  const longest = Math.max(rows, columns);
  return isWholeUpTo(need, longest) ? '' : `Pieces in a line: a whole number from 3 to ${longest}.`;
}
