// Wrong: a new entry gets the largest number in the list plus one, so it can have the number of a deleted one
import { firstEntries, STORAGE_KEY, UNDO_TIME } from './firstEntries';

const TEXTS = ['thing', 'who', 'day'];

const isEntry = (value) => TEXTS.every((name) => typeof value?.[name] === 'string') && typeof value.added === 'number';

function readEntries() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(stored) && stored.every(isEntry)) return stored;
  } catch {
    // Not JSON.
  }
  return firstEntries().map((entry, place) => ({ ...entry, added: place + 1 }));
}

const inOrder = (a, b) => a.day.localeCompare(b.day) || a.added - b.added;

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

  const entries = readEntries();
  const rows = new Map();
  let open = null;
  let deleted = null;
  let undoTimer;

  function showRow(entry) {
    if (!rows.has(entry)) rows.set(entry, makeRow(entry));
    const row = rows.get(entry);
    for (const name of TEXTS) row.querySelector(`.${name}`).textContent = entry[name];
    row.querySelector('.edit').setAttribute('aria-label', `Edit ${entry.thing}`);
    row.querySelector('.delete').setAttribute('aria-label', `Delete ${entry.thing}`);
    entries.sort(inOrder);
    list.insertBefore(row, rows.get(entries[entries.indexOf(entry) + 1]) ?? null);
  }

  function makeRow(entry) {
    const row = rowTemplate.content.firstElementChild.cloneNode(true);
    row.querySelector('.edit').addEventListener('click', () => edit(entry));
    row.querySelector('.delete').addEventListener('click', () => remove(entry));
    return row;
  }

  const editButton = (entry) => rows.get(entry).querySelector('.edit');

  function finish(text) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    allHome.hidden = entries.length > 0;
    message.textContent = text;
  }

  function fillForm(entry) {
    open = entry;
    for (const name of TEXTS) fields[name].value = entry ? entry[name] : '';
    formTitle.textContent = entry ? `Change: ${entry.thing}` : 'New entry';
    sendButton.textContent = entry ? 'Save' : 'Add';
    cancelButton.hidden = !entry;
  }

  function send(event) {
    event.preventDefault();
    const typed = Object.fromEntries(TEXTS.map((name) => [name, fields[name].value.trim()]));
    const missing = TEXTS.find((name) => !typed[name]);
    if (missing) {
      message.textContent = 'Fill in all three fields.';
      fields[missing].focus();
      return;
    }
    const isNew = !open;
    const entry = open ?? { added: Math.max(0, ...entries.map(({ added }) => added)) + 1 };
    Object.assign(entry, typed);
    if (isNew) entries.push(entry);
    showRow(entry);
    fillForm(null);
    finish(`${isNew ? 'Added' : 'Saved'}: ${entry.thing}`);
    (isNew ? fields.thing : editButton(entry)).focus();
  }

  function edit(entry) {
    fillForm(entry);
    message.textContent = '';
    fields.thing.focus();
  }

  function remove(entry) {
    const place = entries.indexOf(entry);
    entries.splice(place, 1);
    if (deleted) rows.delete(deleted);
    rows.get(entry).remove();
    if (entry === open) fillForm(null);
    finish(`Deleted: ${entry.thing}`);
    offerUndo(entry);
    const neighbor = entries[place] ?? entries.at(-1);
    (neighbor ? editButton(neighbor) : fields.thing).focus();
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

  form.addEventListener('submit', send);
  cancelButton.addEventListener('click', () => {
    const entry = open;
    fillForm(null);
    message.textContent = '';
    editButton(entry).focus();
  });
  undoButton.addEventListener('click', () => {
    clearTimeout(undoTimer);
    undoButton.hidden = true;
    const entry = deleted;
    deleted = null;
    entries.push(entry);
    showRow(entry);
    finish(`Back again: ${entry.thing}`);
    editButton(entry).focus();
  });
  entries.sort(inOrder).forEach(showRow);
  allHome.hidden = entries.length > 0;
}
