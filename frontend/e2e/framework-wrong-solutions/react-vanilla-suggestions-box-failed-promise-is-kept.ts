// Wrong: the memory keeps the promise of every request, also when it has failed.
// Fails: seeds-failure
import { findPlants } from './library';
import { PAUSE } from './searchBox';

/** What the page knows about one text. */
interface Known {
  names: string[];
  more: boolean; // true: the library has names for this text that are not here yet
}

/** The name in three pieces. The middle one is a <mark> with the first place where the text stands. */
function markText(name: string, text: string): (string | Node)[] {
  const start = name.toLowerCase().indexOf(text);
  const end = start + text.length;
  const mark = document.createElement('mark');
  mark.textContent = name.slice(start, end);
  return [name.slice(0, start), mark, name.slice(end)];
}

/** Makes the search box work. The page calls this function once. */
export function setUpSearch(box: HTMLElement): void {
  const field = box.querySelector<HTMLInputElement>('.field')!;
  const line = box.querySelector<HTMLElement>('.line')!;
  const list = box.querySelector<HTMLElement>('.list')!;

  const memory = new Map<string, Known>();
  const promises = new Map<string, ReturnType<typeof findPlants>>();
  let text = ''; // what the list is about, without outer spaces and capital letters
  let active = -1; // the place of the active entry in the list, or -1
  let timer: number | undefined;
  let request: AbortController | null = null; // the one on its way

  /** Leaves the text so far. After this, nothing that was planned or sent can change the page. */
  function stop() {
    window.clearTimeout(timer);
    request?.abort();
    request = null;
    active = -1;
    list.scrollTop = 0; // now, and not when the list opens again: a closed list cannot be scrolled
  }

  function endSearch() {
    stop();
    show([]);
  }

  /** The text in the field has changed. */
  function search() {
    stop();
    text = field.value.trim().toLowerCase();
    const known = recall();
    if (!text) endSearch();
    else if (known) showKnown(known);
    else {
      show([], '', 'Looking for plants');
      timer = window.setTimeout(ask, PAUSE);
    }
  }

  /** What the page can say about the text without the library, or undefined. */
  function recall(): Known | undefined {
    for (let length = text.length - 1; length > 0; length -= 1) {
      const shorter = memory.get(text.slice(0, length));
      // A plant for the longer text is a plant for the shorter one too, so nothing is missing in a complete answer.
      if (shorter && !shorter.more) {
        return { names: shorter.names.filter((name) => name.toLowerCase().includes(text)), more: false };
      }
    }
    return memory.get(text);
  }

  /** Asks for the names that come after the known ones: the first part, or the next one. */
  async function ask() {
    const asked = text;
    const names = memory.get(asked)?.names ?? [];
    const { signal } = (request = new AbortController());
    show(names, names.length ? 'Show more' : '', 'Looking for plants');
    const key = `${asked} ${names.length}`;
    if (!promises.has(key)) promises.set(key, findPlants(asked, names.length, signal));
    const answer = await promises.get(key)!.catch(() => null);
    if (signal.aborted) promises.delete(key);
    if (signal.aborted) return; // nobody waits for this any more, whether it is an answer or an error
    request = null;
    if (!answer) {
      show(names, 'Try again', 'The library does not answer');
      return;
    }
    const known = { names: [...names, ...answer.names], more: answer.more };
    memory.set(asked, known);
    showKnown(known);
  }

  function showKnown({ names, more }: Known) {
    show(names, more ? 'Show more' : '', names.length ? '' : 'No plant with this name');
  }

  /** Draws the names, the entry that comes after them, and the message. Without entries the list is closed. */
  function show(names: string[], action = '', message = '') {
    const entries = names.map((name) => makeEntry(markText(name, text), () => choose(name)));
    if (action) {
      const last = makeEntry([action], () => { if (!request) ask(); });
      last.className = 'action';
      entries.push(last);
    }
    entries.forEach((entry, place) => { entry.id = `plant-${place}`; });
    list.replaceChildren(...entries);
    list.hidden = !entries.length;
    field.setAttribute('aria-expanded', String(!list.hidden));
    if (line.textContent !== message) line.textContent = message; // so the same message is not read out twice
    activate(active);
  }

  function makeEntry(content: (string | Node)[], use: () => void) {
    const entry = document.createElement('li');
    entry.setAttribute('role', 'option');
    entry.append(...content);
    entry.addEventListener('click', use);
    return entry;
  }

  /** Makes the entry at this place the active one. When there is none at this place, no entry is active. */
  function activate(place: number) {
    const entry = list.children[place];
    active = entry ? place : -1;
    for (const each of Array.from(list.children)) each.setAttribute('aria-selected', String(each === entry));
    if (entry) field.setAttribute('aria-activedescendant', entry.id);
    else field.removeAttribute('aria-activedescendant');
  }

  /** Makes the active entry one place up or down, but never past an end of the list, and brings it into sight. */
  function move(step: number) {
    activate(Math.max(0, Math.min(active + step, list.children.length - 1)));
    list.children[active].scrollIntoView({ block: 'nearest' });
  }

  function choose(name: string) {
    field.value = name;
    endSearch();
  }

  function pressKey(event: KeyboardEvent) {
    if (event.key === 'Escape') endSearch();
    if (list.hidden) return; // the keys do here what they do in every field
    if (event.key === 'ArrowDown') move(1);
    else if (event.key === 'ArrowUp') move(-1);
    else if (event.key === 'Enter') list.querySelector<HTMLElement>('[aria-selected="true"]')?.click();
    else return;
    event.preventDefault();
  }

  field.addEventListener('input', search);
  field.addEventListener('keydown', pressKey);
  field.addEventListener('blur', endSearch);
  // A press takes the focus out of the field, and the blur would close the list before the click arrives.
  list.addEventListener('mousedown', (event) => event.preventDefault());
}
