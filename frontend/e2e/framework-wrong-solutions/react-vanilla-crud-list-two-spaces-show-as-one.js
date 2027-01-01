// Wrong: two spaces between words become one in the row, the labels, the title and the message
import { firstEntries, STORAGE_KEY, UNDO_TIME } from './firstEntries';

const TEXTS = ['thing', 'who', 'day'];

const isEntry = (value) => TEXTS.every((name) => typeof value?.[name] === 'string');
const shown = (text) => text.replace(/\s+/g, ' ');

function readEntries() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(stored) && stored.every(isEntry)) return stored;
  } catch {
    // Not JSON.
  }
  return firstEntries();
}

export function setUpLendingList(page) {
  const form = page.querySelector('.entry-form');
  const fields = form.elements;
  const formTitle = page.querySelector('.form-title');
  const sendButton = page.querySelector('.send');
  const cancelButton = page.querySelector('.cancel');
  const message = page.querySelector('.message');
  const undoButton = page.querySelector('.undo');
  const list = page.querySelector('.entries');
  const allHome = page.querySelector('.all-home');
  const rowTemplate = page.querySelector('.row');

  let lastId = 0;
  const withId = (entry) => ({ ...entry, id: ++lastId });

  let entries = readEntries().map(withId);
  let openId = null;
  let deleted = null;
  let undoTimer;

  function update(newEntries, text) {
    entries = newEntries;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    render();
    message.textContent = shown(text);
  }

  function render() {
    const sorted = [...entries].sort((a, b) => a.day.localeCompare(b.day) || a.id - b.id);
    list.replaceChildren(...sorted.map(makeRow));
    allHome.hidden = entries.length > 0;
  }

  function makeRow(entry) {
    const row = rowTemplate.content.firstElementChild.cloneNode(true);
    row.dataset.id = entry.id;
    for (const name of TEXTS) row.querySelector(`.${name}`).textContent = shown(entry[name]);
    row.querySelector('.edit').setAttribute('aria-label', `Edit ${shown(entry.thing)}`);
    row.querySelector('.delete').setAttribute('aria-label', `Delete ${shown(entry.thing)}`);
    return row;
  }

  function fillForm(entry) {
    openId = entry ? entry.id : null;
    for (const name of TEXTS) fields[name].value = entry ? entry[name] : '';
    formTitle.textContent = entry ? `Change: ${shown(entry.thing)}` : 'New entry';
    sendButton.textContent = entry ? 'Save' : 'Add';
    cancelButton.hidden = !entry;
  }

  const focusEdit = (id) => list.querySelector(`[data-id="${id}"] .edit`).focus();

  function send(event) {
    event.preventDefault();
    const typed = Object.fromEntries(TEXTS.map((name) => [name, fields[name].value.trim()]));
    const missing = TEXTS.find((name) => !typed[name]);
    if (missing) {
      message.textContent = 'Fill in all three fields.';
      fields[missing].focus();
      return;
    }
    const id = openId;
    fillForm(null);
    if (id === null) {
      update([...entries, withId(typed)], `Added: ${typed.thing}`);
      fields.thing.focus();
    } else {
      update(entries.map((entry) => (entry.id === id ? { ...typed, id } : entry)), `Saved: ${typed.thing}`);
      focusEdit(id);
    }
  }

  function edit(entry) {
    fillForm(entry);
    message.textContent = '';
    fields.thing.focus();
  }

  function cancel() {
    const id = openId;
    fillForm(null);
    message.textContent = '';
    focusEdit(id);
  }

  function remove(entry, place) {
    if (entry.id === openId) fillForm(null);
    update(entries.filter((one) => one !== entry), `Deleted: ${entry.thing}`);
    offerUndo(entry);
    const neighbor = list.children[place] ?? list.lastElementChild;
    (neighbor?.querySelector('.edit') ?? fields.thing).focus();
  }

  function offerUndo(entry) {
    deleted = entry;
    undoButton.hidden = false;
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      if (document.activeElement === undoButton) fields.thing.focus();
      undoButton.hidden = true;
    }, UNDO_TIME);
  }

  function undo() {
    clearTimeout(undoTimer);
    undoButton.hidden = true;
    update([...entries, deleted].sort((a, b) => a.id - b.id), `Back again: ${deleted.thing}`);
    focusEdit(deleted.id);
  }

  form.addEventListener('submit', send);
  cancelButton.addEventListener('click', cancel);
  undoButton.addEventListener('click', undo);
  list.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const row = button.closest('.entry');
    const entry = entries.find(({ id }) => id === Number(row.dataset.id));
    if (button.matches('.edit')) edit(entry);
    else remove(entry, [...list.children].indexOf(row));
  });
  render();
}
