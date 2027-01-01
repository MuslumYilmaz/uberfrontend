// Wrong: the names are escaped in the data, so the search also finds the letters lt and amp
import { loadThings } from './things';

const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const packedText = (thing) => `Packed: ${thing.packed} of ${thing.needed}`;

export function setUpVanList(page) {
  const find = (selector) => page.querySelector(selector);
  const message = find('.message');
  const undoButton = find('.undo');
  const retry = find('.try-again');
  const search = find('#search');
  const choice = find('#box');
  const list = find('.things');
  let things = [];

  const visible = () => {
    const text = escapeHtml(search.value.trim().toLowerCase());
    return things.filter((thing) => thing.name.toLowerCase().includes(text) && (!choice.value || thing.box === choice.value));
  };

  function drawCount() {
    const shown = visible();
    const sum = (key) => shown.reduce((total, thing) => total + thing[key], 0);
    find('.count').textContent = `Things: ${shown.length}, pieces packed: ${sum('packed')} of ${sum('needed')}`;
  }

  function draw() {
    list.innerHTML = visible().map((thing) => `<li class="thing" data-id="${thing.id}">
      <span class="name">${thing.name}</span><span class="box">${thing.box}</span>
      <span class="packed">${packedText(thing)}</span>
      <button type="button" class="pack" aria-label="Pack one: ${thing.name}"><span class="picture" aria-hidden="true">🚐</span> Pack one</button>
      <button type="button" class="remove" aria-label="Remove ${thing.name}">Remove</button></li>`).join('');
    find('.nothing').hidden = visible().length > 0;
    drawCount();
  }

  async function load() {
    message.textContent = 'Loading the list';
    retry.hidden = true;
    try {
      things = (await loadThings()).map((thing) => ({ ...thing, name: escapeHtml(thing.name) }));
    } catch (error) {
      message.textContent = 'The list did not load.';
      retry.hidden = false;
      return;
    }
    message.textContent = '';
    find('.content').hidden = false;
    draw();
  }

  list.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const row = button.closest('.thing');
    const place = things.findIndex((one) => one.id === row.dataset.id);
    const thing = things[place];
    if (button.matches('.pack')) {
      thing.packed = thing.packed === thing.needed ? 0 : thing.packed + 1;
      row.querySelector('.packed').textContent = packedText(thing);
      drawCount();
      return;
    }
    things.splice(place, 1);
    draw();
    message.innerHTML = `Removed: ${thing.name}`;
    undoButton.hidden = false;
    undoButton.focus();
    undoButton.onclick = () => {
      things.splice(place, 0, thing);
      message.textContent = '';
      undoButton.hidden = true;
      draw();
      list.focus();
    };
  });
  search.addEventListener('input', draw);
  choice.addEventListener('change', draw);
  retry.addEventListener('click', load);
  load();
}
