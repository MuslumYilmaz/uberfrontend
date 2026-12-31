// Wrong: the largest number of a lift stays, also after a new list
import { newRow } from './boardHtml';
import { openConnection, type Lift, type PageMessage, type ServerMessage } from './liftServer';

/** The pauses before the next tries, in seconds. The last one is for all tries after that. */
const PAUSES = [1, 2, 4, 8];

/** Keeps one connection to the server, and one valley joined on it. It knows nothing about the table. */
export function keepJoined(firstValley: string, say: (state: string) => void, take: (message: ServerMessage) => void) {
  let valley = firstValley;
  let socket: WebSocket | null = null; // from openConnection() until its close event
  let pausesUsed = 0;
  let timer = 0;

  function connect() {
    const mine = openConnection();
    socket = mine;
    say('Loading');
    mine.addEventListener('open', () => send('join'));
    mine.addEventListener('message', (event) => {
      const message = JSON.parse(event.data) as ServerMessage;
      if (message.valley !== valley) return; // it was on its way when we left this valley
      if (message.type === 'list') {
        pausesUsed = 0;
        say('Live');
      }
      take(message);
    });
    mine.addEventListener('close', () => {
      if (socket !== mine) return; // `end` has closed it
      socket = null;
      const pause = PAUSES[Math.min(pausesUsed, PAUSES.length - 1)];
      pausesUsed += 1;
      say(`No connection. Next try in ${pause} s`);
      timer = window.setTimeout(connect, pause * 1000);
    });
  }

  function send(type: PageMessage['type']) {
    const message: PageMessage = { type, valley };
    socket!.send(JSON.stringify(message));
  }

  connect();
  return {
    choose(nextValley: string) {
      const isOpen = socket?.readyState === WebSocket.OPEN;
      if (isOpen) send('leave');
      valley = nextValley;
      say('Loading');
      if (isOpen) send('join');
      if (socket) return; // one that is still opening joins when it is open
      window.clearTimeout(timer);
      pausesUsed = 0;
      connect();
    },
    end() {
      window.clearTimeout(timer);
      const last = socket;
      socket = null;
      last?.close();
    },
  };
}

/** Makes the board work. The function that it returns ends everything again. */
export function setUpBoard(board: HTMLElement): () => void {
  const field = board.querySelector<HTMLSelectElement>('.valley')!;
  const state = board.querySelector<HTMLElement>('.state')!;
  const table = board.querySelector<HTMLElement>('.lifts')!;

  // What the server has said last about each lift, and what stands in the table.
  const lifts = new Map<number, Lift & { number: number }>();
  const rows = new Map<number, { row: HTMLElement; minutes: number | null }>();
  const largest = new Map<number, number>();
  let frame = 0; // 0 while the table is up to date

  function take(message: ServerMessage) {
    if (message.type === 'list') {
      for (const { id } of message.lifts) largest.set(id, Math.max(message.number, largest.get(id) ?? 0));
      lifts.clear();
      for (const lift of message.lifts) lifts.set(lift.id, { ...lift, number: message.number });
    } else {
      const lift = lifts.get(message.id);
      if (!lift || message.number < (largest.get(message.id) ?? 0)) return;
      largest.set(message.id, message.number);
      lift.minutes = message.minutes;
      lift.number = message.number;
    }
    if (!frame) frame = requestAnimationFrame(draw);
  }

  /** Brings the table to where `lifts` is. It only touches what has changed. */
  function draw() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const [id, { row }] of rows) {
      if (lifts.has(id)) continue;
      row.remove();
      rows.delete(id);
    }
    for (const { id, name, minutes } of lifts.values()) {
      if (!rows.has(id)) addRow(id, name);
      const shown = rows.get(id)!;
      if (shown.minutes === minutes) continue;
      shown.row.querySelector('.minutes')!.textContent = `${minutes} min`;
      if (shown.minutes !== null) markChange(shown.row.querySelector('.change')!, minutes - shown.minutes);
      shown.minutes = minutes;
    }
  }

  function addRow(id: number, name: string) {
    const row = newRow();
    row.querySelector('.name')!.textContent = name;
    table.append(row);
    rows.set(id, { row, minutes: null });
  }

  const connection = keepJoined(field.value, (text) => { state.textContent = text; }, take);

  function chooseValley() {
    lifts.clear();
    draw(); // now, and not with the next frame: the lifts of the next valley have the same ids
    connection.choose(field.value);
  }

  field.addEventListener('change', chooseValley);
  return () => {
    field.removeEventListener('change', chooseValley);
    connection.end();
    cancelAnimationFrame(frame);
  };
}

/** Writes how the time has changed. The colors come from the two classes. */
export function markChange(cell: Element, difference: number) {
  const isLonger = difference > 0;
  cell.textContent = isLonger ? `▲ ${difference} longer` : `▼ ${-difference} shorter`;
  cell.classList.toggle('longer', isLonger);
  cell.classList.toggle('shorter', !isLonger);
}
