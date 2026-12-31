// Wrong: a full list sets the number of a lift only when its time is another one
import { newRow } from './boardHtml';
import { openConnection, type Lift, type PageMessage, type ServerMessage } from './liftServer';

const PAUSES = [1, 2, 4, 8];

export function keepJoined(firstValley: string, say: (state: string) => void, take: (message: ServerMessage) => void) {
  let valley = firstValley;
  let socket: WebSocket | null = null;
  let pausesUsed = 0;
  let timer = 0;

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
      if (socket) return;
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

export function setUpBoard(board: HTMLElement): () => void {
  const field = board.querySelector<HTMLSelectElement>('.valley')!;
  const state = board.querySelector<HTMLElement>('.state')!;
  const table = board.querySelector<HTMLElement>('.lifts')!;
  const lifts = new Map<number, Lift & { number: number }>();
  const rows = new Map<number, { row: HTMLElement; minutes: number | null }>();
  let frame = 0;

  function take(message: ServerMessage) {
    if (message.type === 'list') {
      const before = new Map(lifts);
      lifts.clear();
      for (const lift of message.lifts) {
        const old = before.get(lift.id);
        const number = old && old.minutes === lift.minutes ? old.number : message.number;
        lifts.set(lift.id, { ...lift, number });
      }
    } else {
      const lift = lifts.get(message.id);
      if (!lift || message.number < lift.number) return;
      lift.minutes = message.minutes;
      lift.number = message.number;
    }
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function draw() {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const [id, { row }] of Array.from(rows)) {
      if (lifts.has(id)) continue;
      row.remove();
      rows.delete(id);
    }
    for (const { id, name, minutes } of Array.from(lifts.values())) {
      if (!rows.has(id)) {
        const row = newRow();
        row.querySelector('.name')!.textContent = name;
        table.append(row);
        rows.set(id, { row, minutes: null });
      }
      const shown = rows.get(id)!;
      if (shown.minutes === minutes) continue;
      shown.row.querySelector('.minutes')!.textContent = `${minutes} min`;
      if (shown.minutes !== null) markChange(shown.row.querySelector('.change')!, minutes - shown.minutes);
      shown.minutes = minutes;
    }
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

export function markChange(cell: Element, difference: number) {
  const isLonger = difference > 0;
  cell.textContent = isLonger ? `▲ ${difference} longer` : `▼ ${-difference} shorter`;
  cell.classList.toggle('longer', isLonger);
  cell.classList.toggle('shorter', !isLonger);
}
