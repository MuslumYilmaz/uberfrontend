// Wrong: every Edit adds a listener to the form that knows its own entry
import { firstEntries, STORAGE_KEY, UNDO_TIME } from './firstEntries';

/** The three texts of an entry. The fields of the form and the parts of a row have the same names. */
const TEXTS = ['thing', 'who', 'day'];

const isEntry = (value) => TEXTS.every((name) => typeof value?.[name] === 'string');

/** The stored entries, or the first ones when the storage has no list of entries. */
function readEntries() {
  try {
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(stored) && stored.every(isEntry)) return stored;
  } catch {
    // Not JSON, so this code has not written it.
  }
  return firstEntries();
}

/** Makes the page work. It is called once for each new page, with the element around everything. */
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
  const withId = (entry) => ({ ...entry, id: ++lastId }); // the smaller id was added first

  let entries = readEntries().map(withId); // always in the order in which they were added
  let openId = null; // the entry in the form, or null when the form is for a new one
  let deleted = null; // the entry that Undo brings back
  let undoTimer;

  /** Every change of the list goes through here. */
  function update(newEntries, text) {
    entries = newEntries;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    render();
    message.textContent = text;
  }

  /** Draws the whole list from `entries`. It leaves the form alone, because somebody may be typing there. */
  function render() {
    const sorted = [...entries].sort((a, b) => a.day.localeCompare(b.day) || a.id - b.id);
    list.replaceChildren(...sorted.map(makeRow));
    allHome.hidden = entries.length > 0;
  }

  function makeRow(entry) {
    const row = rowTemplate.content.firstElementChild.cloneNode(true);
    row.dataset.id = entry.id;
    for (const name of TEXTS) row.querySelector(`.${name}`).textContent = entry[name];
    row.querySelector('.edit').setAttribute('aria-label', `Edit ${entry.thing}`);
    row.querySelector('.delete').setAttribute('aria-label', `Delete ${entry.thing}`);
    return row;
  }

  /** Puts an entry into the form. Without one, the form is empty and for a new entry. */
  function fillForm(entry) {
    openId = entry ? entry.id : null;
    for (const name of TEXTS) fields[name].value = entry ? entry[name] : '';
    formTitle.textContent = entry ? `Change: ${entry.thing}` : 'New entry';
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
    if (id !== null) return;
    fillForm(null);
    if (id === null) {
      update([...entries, withId(typed)], `Added: ${typed.thing}`);
      fields.thing.focus();
    } else {
    }
  }

  function edit(entry) {
    fillForm(entry);
    message.textContent = '';
    fields.thing.focus();
    const save = () => {
      if (openId === null || TEXTS.some((name) => !fields[name].value.trim())) return;
      const typed = Object.fromEntries(TEXTS.map((name) => [name, fields[name].value.trim()]));
      update(entries.map((one) => (one.id === entry.id ? { ...typed, id: one.id } : one)), `Saved: ${typed.thing}`);
      setTimeout(() => fillForm(null));
      if (openId === entry.id) focusEdit(entry.id);
    };
    form.addEventListener('submit', save);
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

  /** Shows Undo for this entry and for the next seconds. Whatever was offered before is over. */
  function offerUndo(entry) {
    deleted = entry;
    undoButton.hidden = false;
    clearTimeout(undoTimer);
    undoTimer = setTimeout(() => {
      if (document.activeElement === undoButton) fields.thing.focus(); // a hidden button loses the focus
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
