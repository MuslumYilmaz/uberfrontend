// Wrong: the message and Undo go away after 5 seconds
import { loadThings } from './things';

const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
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
  let timer;

  const visible = () => things.filter((thing) => thing.name.toLowerCase().includes(search.value.trim().toLowerCase())
    && (!choice.value || thing.box === choice.value));

  function drawCount() {
    const shown = visible();
    const sum = (key) => shown.reduce((total, thing) => total + thing[key], 0);
    find('.count').textContent = `Things: ${shown.length}, pieces packed: ${sum('packed')} of ${sum('needed')}`;
  }

  function draw() {
    list.innerHTML = visible().map((thing) => `<li class="thing" data-id="${thing.id}">
      <span class="name">${escapeHtml(thing.name)}</span><span class="box">${thing.box}</span>
      <span class="packed">${packedText(thing)}</span>
      <button type="button" class="pack" aria-label="Pack one: ${escapeHtml(thing.name)}"><span class="picture" aria-hidden="true">🚐</span> Pack one</button>
      <button type="button" class="remove" aria-label="Remove ${escapeHtml(thing.name)}">Remove</button></li>`).join('');
    find('.nothing').hidden = visible().length > 0;
    drawCount();
  }

  async function load() {
    message.textContent = 'Loading the list';
    retry.hidden = true;
    try {
      things = await loadThings();
    } catch (error) {
      message.textContent = 'The list did not load.';
      retry.hidden = false;
      return;
    }
    message.textContent = '';
    find('.content').hidden = false;
    draw();
  }

  function dismiss() {
    clearTimeout(timer);
    message.textContent = '';
    undoButton.hidden = true;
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
    message.textContent = `Removed: ${thing.name}`;
    undoButton.hidden = false;
    undoButton.focus();
    clearTimeout(timer);
    timer = setTimeout(dismiss, 5000);
    undoButton.onclick = () => {
      things.splice(place, 0, thing);
      dismiss();
      draw();
      list.focus();
    };
  });
  search.addEventListener('input', draw);
  choice.addEventListener('change', draw);
  retry.addEventListener('click', load);
  load();
}
