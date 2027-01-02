// Wrong: the form is empty when an entry with the same three texts is deleted
import { firstEntries, STORAGE_KEY, UNDO_TIME } from './firstEntries';

const TEXTS = ['thing', 'who', 'day'];
const isEntry = (v) => TEXTS.every((n) => typeof v?.[n] === 'string') && typeof v.id === 'number';

function readEntries() {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(s) && s.every(isEntry)) return s;
  } catch {
    // not ours
  }
  return firstEntries().map((e, i) => ({ ...e, id: i + 1 }));
}

export function setUpLendingList(page) {
  const $ = (s) => page.querySelector(s);
  const form = $('.entry-form');
  const fields = form.elements;
  const list = $('.entries');
  const message = $('.message');
  const undo = $('.undo');
  let entries = readEntries();
  let lastId = Math.max(0, ...entries.map((e) => e.id));
  let openId = null;
  let deleted = null;
  let timer;

  function render() {
    const sorted = [...entries].sort((a, b) => a.day.localeCompare(b.day) || a.id - b.id);
    list.replaceChildren(...sorted.map((entry) => {
      const row = $('.row').content.firstElementChild.cloneNode(true);
      row.dataset.id = entry.id;
      for (const n of TEXTS) row.querySelector(`.${n}`).textContent = entry[n];
      row.querySelector('.edit').setAttribute('aria-label', `Edit ${entry.thing}`);
      row.querySelector('.delete').setAttribute('aria-label', `Delete ${entry.thing}`);
      return row;
    }));
    $('.all-home').hidden = entries.length > 0;
  }

  function commit(text) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    render();
    message.textContent = text;
  }

  function fill(entry) {
    openId = entry ? entry.id : null;
    for (const n of TEXTS) fields[n].value = entry ? entry[n] : '';
    $('.form-title').textContent = entry ? `Change: ${entry.thing}` : 'New entry';
    $('.send').textContent = entry ? 'Save' : 'Add';
    $('.cancel').hidden = !entry;
  }

  const focusEdit = (id) => list.querySelector(`[data-id="${id}"] .edit`).focus();

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const typed = Object.fromEntries(TEXTS.map((n) => [n, fields[n].value.trim()]));
    const missing = TEXTS.find((n) => !typed[n]);
    if (missing) {
      message.textContent = 'Fill in all three fields.';
      fields[missing].focus();
      return;
    }
    const id = openId;
    fill(null);
    if (id === null) {
      entries.push({ ...typed, id: ++lastId });
      commit(`Added: ${typed.thing}`);
      fields.thing.focus();
    } else {
      entries = entries.map((e) => (e.id === id ? { ...typed, id } : e));
      commit(`Saved: ${typed.thing}`);
      focusEdit(id);
    }
  });

  $('.cancel').addEventListener('click', () => {
    const id = openId;
    fill(null);
    message.textContent = '';
    focusEdit(id);
  });

  undo.addEventListener('click', () => {
    clearTimeout(timer);
    undo.hidden = true;
    entries = [...entries, deleted].sort((a, b) => a.id - b.id);
    commit(`Back again: ${deleted.thing}`);
    focusEdit(deleted.id);
  });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const row = button.closest('.entry');
    const entry = entries.find((e) => e.id === Number(row.dataset.id));
    if (button.matches('.edit')) {
      fill(entry);
      message.textContent = '';
      fields.thing.focus();
      return;
    }
    const place = [...list.children].indexOf(row);
    const inForm = entries.find((e) => e.id === openId);
    deleted = entry;
    entries = entries.filter((e) => e !== entry);
    // wrong: compares the texts, not which entry it is
    if (inForm && TEXTS.every((n) => inForm[n] === entry[n])) fill(null);
    commit(`Deleted: ${entry.thing}`);
    undo.hidden = false;
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (document.activeElement === undo) fields.thing.focus();
      undo.hidden = true;
    }, UNDO_TIME);
    const next = list.children[place] ?? list.lastElementChild;
    (next ? next.querySelector('.edit') : fields.thing).focus();
  });

  render();
}
