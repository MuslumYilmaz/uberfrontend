// Wrong: the picture gets a listener of its own, and the press still reaches the button
import { loadThings } from './things';

/** Makes text safe between tags and inside quotes. A browser reads `<` as a tag, and a quote can end an attribute. */
function escapeHtml(text) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}

function packedText(thing) {
  return `Packed: ${thing.packed} of ${thing.needed}`;
}

/** The HTML of one row. */
function rowHtml(thing) {
  const name = escapeHtml(thing.name);
  return `
    <li class="thing" data-id="${thing.id}">
      <span class="name">${name}</span>
      <span class="box">${escapeHtml(thing.box)}</span>
      <span class="packed">${packedText(thing)}</span>
      <button type="button" class="pack" aria-label="Pack one: ${name}">
        <span class="picture" aria-hidden="true">🚐</span> Pack one
      </button>
      <button type="button" class="remove" aria-label="Remove ${name}">Remove</button>
    </li>`;
}

/** Makes the list work. The page calls it once, with the element around everything. */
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

  // All things that are still on the list, in their order.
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

  /** The things that fit the search and the box. */
  function visibleThings() {
    const text = searchField.value.trim().toLowerCase();
    const box = boxChoice.value;
    return things.filter((thing) => thing.name.toLowerCase().includes(text) && (!box || thing.box === box));
  }

  function draw() {
    const visible = visibleThings();
    list.innerHTML = visible.map(rowHtml).join('');
    list.querySelectorAll('.picture').forEach((picture) => {
      picture.addEventListener('click', () => pack(picture.closest('.thing')));
    });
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

  /** One more piece is in the van. When all of them are, the next press starts at 0 again. */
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
    offerUndo(thing, place);
  }

  function offerUndo(thing, place) {
    message.textContent = `Removed: ${thing.name}`;
    undoButton.hidden = false;
    undoButton.focus();
    // One property holds one function, so the Undo of the thing before is gone.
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
