// Wrong: takes an answer with five names for a part of a longer one, although the library says that it has no more
import { findPlants } from './library';
import { PAUSE } from './searchBox';

interface Known {
  names: string[];
  more: boolean;
  complete: boolean;
}

function markText(name: string, text: string): (string | Node)[] {
  const start = name.toLowerCase().indexOf(text);
  const end = start + text.length;
  const mark = document.createElement('mark');
  mark.textContent = name.slice(start, end);
  return [name.slice(0, start), mark, name.slice(end)];
}

export function setUpSearch(box: HTMLElement): void {
  const field = box.querySelector<HTMLInputElement>('.field')!;
  const line = box.querySelector<HTMLElement>('.line')!;
  const list = box.querySelector<HTMLElement>('.list')!;

  const memory = new Map<string, Known>();
  let text = '';
  let active = -1;
  let timer: number | undefined;
  let request: AbortController | null = null;

  function stop() {
    window.clearTimeout(timer);
    request?.abort();
    request = null;
    active = -1;
    list.scrollTop = 0;
  }

  function endSearch() {
    stop();
    show([]);
  }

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

  function recall(): Known | undefined {
    for (let length = text.length - 1; length > 0; length -= 1) {
      const shorter = memory.get(text.slice(0, length));
      if (shorter && shorter.complete) {
        const names = shorter.names.filter((name) => name.toLowerCase().includes(text));
        return { names, more: false, complete: true };
      }
    }
    return memory.get(text);
  }

  async function ask() {
    const asked = text;
    const names = memory.get(asked)?.names ?? [];
    const { signal } = (request = new AbortController());
    show(names, names.length ? 'Show more' : '', 'Looking for plants');
    const answer = await findPlants(asked, names.length, signal).catch(() => null);
    if (signal.aborted) return;
    request = null;
    if (!answer) {
      show(names, 'Try again', 'The library does not answer');
      return;
    }
    const known = { names: [...names, ...answer.names], more: answer.more, complete: answer.names.length < 5 };
    memory.set(asked, known);
    showKnown(known);
  }

  function showKnown({ names, more }: Known) {
    show(names, more ? 'Show more' : '', names.length ? '' : 'No plant with this name');
  }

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
    if (line.textContent !== message) line.textContent = message;
    activate(active);
  }

  function makeEntry(content: (string | Node)[], use: () => void) {
    const entry = document.createElement('li');
    entry.setAttribute('role', 'option');
    entry.append(...content);
    entry.addEventListener('click', use);
    return entry;
  }

  function activate(place: number) {
    const entry = list.children[place];
    active = entry ? place : -1;
    for (const each of Array.from(list.children)) each.setAttribute('aria-selected', String(each === entry));
    if (entry) field.setAttribute('aria-activedescendant', entry.id);
    else field.removeAttribute('aria-activedescendant');
  }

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
    if (list.hidden) return;
    if (event.key === 'ArrowDown') move(1);
    else if (event.key === 'ArrowUp') move(-1);
    else if (event.key === 'Enter') list.querySelector<HTMLElement>('[aria-selected="true"]')?.click();
    else return;
    event.preventDefault();
  }

  field.addEventListener('input', search);
  field.addEventListener('keydown', pressKey);
  field.addEventListener('blur', endSearch);
  list.addEventListener('mousedown', (event) => event.preventDefault());
}
