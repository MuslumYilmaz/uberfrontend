// Wrong: a diagonal that goes down to the right goes on in the first column, two rows lower
const DIRECTIONS = [[0, 1], [1, 0], [1, 1], [1, -1]];
const PLAYERS = ['shell', 'pebble'];
const NAMES = { shell: 'Shells', pebble: 'Pebbles' };

function possibleLines(rows, columns, need) {
  const lines = [];
  for (let cell = 0; cell < rows * columns; cell += 1) {
    const row = Math.floor(cell / columns);
    const column = cell % columns;
    for (const [down, right] of DIRECTIONS) {
      const lastRow = row + down * (need - 1);
      const lastColumn = column + right * (need - 1);
      if (lastRow >= rows || lastColumn < 0 || (down === 0 && lastColumn >= columns)) continue;
      const cells = Array.from({ length: need }, (_, step) => cell + step * (down * columns + right));
      lines.push({ cells, shell: 0, pebble: 0 });
    }
  }
  return lines;
}

export function setUpLineGame(page) {
  const form = page.querySelector('.settings');
  const problemLine = page.querySelector('.problem');
  const statusLine = page.querySelector('.status');
  const board = page.querySelector('.board');
  const scoreLine = page.querySelector('.score');
  const score = { shell: 0, pebble: 0, draw: 0 };
  let columns;
  let need;
  let linesOf;
  let moves;
  let end;

  function startGame(numbers) {
    ({ columns, need } = numbers);
    const size = numbers.rows * columns;
    linesOf = Array.from({ length: size }, () => []);
    for (const line of possibleLines(numbers.rows, columns, need)) {
      for (const cell of line.cells) linesOf[cell]?.push(line);
    }
    moves = [];
    end = null;
    board.style.setProperty('--columns', columns);
    board.replaceChildren(...Array.from({ length: size }, () => document.createElement('button')));
    board.childNodes.forEach((button, cell) => drawCell(cell, null));
    drawTexts();
  }

  function nextPlayer() {
    return PLAYERS[moves.length % 2];
  }

  function putPiece(cell) {
    if (end || moves.includes(cell)) return;
    const player = nextPlayer();
    moves.push(cell);
    drawCell(cell, player);
    for (const line of linesOf[cell]) line[player] += 1;
    const won = linesOf[cell].filter((line) => line[player] === need);
    for (const other of won.flatMap((line) => line.cells)) board.children[other].classList.add('line');
    if (won.length > 0) end = player;
    else if (moves.length === linesOf.length) end = 'draw';
    if (end) score[end] += 1;
    drawTexts();
  }

  function takeBack() {
    if (moves.length === 0) return;
    const cell = moves.pop();
    const player = nextPlayer();
    for (const line of linesOf[cell]) line[player] -= 1;
    drawCell(cell, null);
    for (const button of board.querySelectorAll('.line')) button.classList.remove('line');
    if (end) score[end] -= 1;
    end = null;
    drawTexts();
  }

  function drawCell(cell, piece) {
    const name = `Row ${Math.floor(cell / columns) + 1}, column ${(cell % columns) + 1}, ${piece ?? 'empty'}`;
    board.children[cell].className = piece ?? '';
    board.children[cell].setAttribute('aria-label', name);
  }

  function drawTexts() {
    if (end === 'draw') statusLine.textContent = 'Nobody wins. The board is full.';
    else if (end) statusLine.textContent = `${NAMES[end]} win.`;
    else statusLine.textContent = `${NAMES[nextPlayer()]} play next.`;
    scoreLine.textContent = `Shells ${score.shell}, Pebbles ${score.pebble}, draws ${score.draw}`;
  }

  function readNumbers() {
    const [rows, columns, need] = ['rows', 'columns', 'need'].map((name) => Number(form.elements[name].value));
    return { rows, columns, need };
  }

  board.addEventListener('click', (event) => {
    const cell = Array.from(board.children).indexOf(event.target.closest('button'));
    if (cell >= 0) putPiece(cell);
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