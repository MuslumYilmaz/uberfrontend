// Wrong: a row that goes is kept and used for the next new lift, with its tick
import { newRow } from './boardHtml';
import { openConnection, type Lift, type PageMessage, type ServerMessage } from './liftServer';

const PAUSES = [1, 2, 4, 8];

export function keepJoined(firstValley: string, say: (state: string) => void, take: (message: ServerMessage) => void) {
  let valley = firstValley;
  let socket: WebSocket | null = null;
  let pausesUsed = 0;
  let timer = 0;

  function send(type: PageMessage['type']) {
    socket!.send(JSON.stringify({ type, valley }));
  }

  function connect() {
    const mine = openConnection();
    socket = mine;
    say('Loading');
    mine.addEventListener('open', () => send('join'));
    mine.addEventListener('message', (event) => {
      const message = JSON.parse(event.data) as ServerMessage;
      if (message.valley !== valley) return;
      if (message.type === 'list') {
        pausesUsed = 0;
        say('Live');
      }
      take(message);
    });
    mine.addEventListener('close', () => {
      if (socket !== mine) return;
      socket = null;
      const pause = PAUSES[Math.min(pausesUsed++, PAUSES.length - 1)];
      say(`No connection. Next try in ${pause} s`);
      timer = window.setTimeout(connect, pause * 1000);
    });
  }

  connect();
  return {
    choose(next: string) {
      const isOpen = socket?.readyState === WebSocket.OPEN;
      if (isOpen) send('leave');
      valley = next;
      say('Loading');
      if (isOpen) send('join');
      if (socket) return;
      clearTimeout(timer);
      pausesUsed = 0;
      connect();
    },
    end() {
      clearTimeout(timer);
      const last = socket;
      socket = null;
      last?.close();
    },
  };
}

export function markChange(cell: Element, difference: number) {
  cell.textContent = difference > 0 ? `▲ ${difference} longer` : `▼ ${-difference} shorter`;
  cell.classList.toggle('longer', difference > 0);
  cell.classList.toggle('shorter', difference < 0);
}

export function setUpBoard(board: HTMLElement): () => void {
  const field = board.querySelector<HTMLSelectElement>('.valley')!;
  const state = board.querySelector<HTMLElement>('.state')!;
  const table = board.querySelector<HTMLElement>('.lifts')!;
  const lifts = new Map<number, Lift & { number: number }>();
  const rows = new Map<number, { row: HTMLElement; minutes: number | null }>();
  const pool = new Map<number, HTMLElement>();
  let frame = 0;

  function draw() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const [id, { row }] of rows) {
      if (lifts.has(id)) continue;
      row.remove();
      pool.set(id, row);
      rows.delete(id);
    }
    for (const { id, name, minutes } of lifts.values()) {
      let shown = rows.get(id);
      if (!shown) {
        const row = pool.get(id) ?? newRow();
        row.querySelector('.name')!.textContent = name;
        const change = row.querySelector('.change')!;
        change.textContent = '';
        change.classList.remove('longer', 'shorter');
        table.append(row);
        shown = { row, minutes: null };
        rows.set(id, shown);
      }
      if (shown.minutes === minutes) continue;
      shown.row.querySelector('.minutes')!.textContent = `${minutes} min`;
      if (shown.minutes !== null) markChange(shown.row.querySelector('.change')!, minutes - shown.minutes);
      shown.minutes = minutes;
    }
  }

  function take(message: ServerMessage) {
    if (message.type === 'list') {
      lifts.clear();
      for (const lift of message.lifts) lifts.set(lift.id, { ...lift, number: message.number });
    } else {
      const lift = lifts.get(message.id);
      if (!lift || message.number < lift.number) return;
      lift.minutes = message.minutes;
      lift.number = message.number;
    }
    if (!frame) frame = requestAnimationFrame(draw);
  }

  const connection = keepJoined(field.value, (text) => { state.textContent = text; }, take);

  function chooseValley() {
    lifts.clear();
    draw();
    connection.choose(field.value);
  }

  field.addEventListener('change', chooseValley);
  return () => {
    field.removeEventListener('change', chooseValley);
    connection.end();
    cancelAnimationFrame(frame);
  };
}
