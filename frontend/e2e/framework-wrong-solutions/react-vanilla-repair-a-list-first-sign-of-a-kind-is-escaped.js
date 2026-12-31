// Wrong: only the first & and the first < of a name are escaped
import { loadThings } from './things';

function escapeFirst(text, sign, name) {
  const at = text.indexOf(sign);
  return at === -1 ? text : text.slice(0, at) + name + text.slice(at + 1);
}

function escapeHtml(text) {
  return escapeFirst(escapeFirst(text, '&', '&amp;'), '<', '&lt;').replaceAll('"', '&quot;');
}

function packedText(thing) {
  return `Packed: ${thing.packed} of ${thing.needed}`;
}

function rowHtml(thing) {
  const name = escapeHtml(thing.name);
  return `
    <li class="thing" data-id="${thing.id}">
      <span class="name">${name}</span>
      <span class="box">${thing.box}</span>
      <span class="packed">${packedText(thing)}</span>
      <button type="button" class="pack" aria-label="Pack one: ${name}">
        <span class="picture" aria-hidden="true">🚐</span> Pack one
      </button>
      <button type="button" class="remove" aria-label="Remove ${name}">Remove</button>
    </li>`;
}

export function setUpVanList(page) {
  const message = page.querySelector('.message');
  const undoButton = page.querySelector('.undo');
  const tryAgainButton = page.querySelector('.try-again');
  const content = page.querySelector('.content');
  const searchField = page.querySelector('#search');
  const boxChoice = page.querySelector('#box');
  const countLine = page.querySelector('.count');
  const list = page.querySelector('.things');
  const nothingLine = page.querySelector('.nothing');
  let things = [];

  async function load() {
    message.textContent = 'Loading the list';
    tryAgainButton.hidden = true;
    try {
      things = await loadThings();
    } catch (error) {
      console.log(error);
      message.textContent = 'The list did not load.';
      tryAgainButton.hidden = false;
      return;
    }
    message.textContent = '';
    content.hidden = false;
    draw();
  }

  function visibleThings() {
    const text = searchField.value.trim().toLowerCase();
    const box = boxChoice.value;
    return things.filter((thing) => thing.name.toLowerCase().includes(text) && (!box || thing.box === box));
  }

  function draw() {
    const visible = visibleThings();
    list.innerHTML = visible.map(rowHtml).join('');
    nothingLine.hidden = visible.length > 0;
    drawCount();
  }

  function drawCount() {
    const visible = visibleThings();
    let needed = 0;
    let packed = 0;
    for (const thing of visible) {
      needed += thing.needed;
      packed += thing.packed;
    }
    countLine.textContent = `Things: ${visible.length}, pieces packed: ${packed} of ${needed}`;
  }

  function pack(row) {
    const thing = things.find((one) => one.id === row.dataset.id);
    thing.packed = thing.packed === thing.needed ? 0 : thing.packed + 1;
    row.querySelector('.packed').textContent = packedText(thing);
    drawCount();
  }

  function remove(row) {
    const place = things.findIndex((one) => one.id === row.dataset.id);
    const [thing] = things.splice(place, 1);
    draw();
    message.textContent = `Removed: ${thing.name}`;
    undoButton.hidden = false;
    undoButton.focus();
    undoButton.onclick = () => {
      things.splice(place, 0, thing);
      message.textContent = '';
      undoButton.hidden = true;
      draw();
      list.focus();
    };
  }

  list.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const row = button.closest('.thing');
    if (button.matches('.pack')) pack(row);
    if (button.matches('.remove')) remove(row);
  });
  searchField.addEventListener('input', draw);
  boxChoice.addEventListener('change', draw);
  tryAgainButton.addEventListener('click', load);
  load();
}
