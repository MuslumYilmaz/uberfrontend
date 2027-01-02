// Wrong: the keys at a later question also scroll the page
// Counts all parts, so that no id is there twice.
let partNumber = 0;

const isOpen = (part) => part.querySelector('.question').getAttribute('aria-expanded') === 'true';

/** The first question and the first answer in a part are always its own. The ones of an accordion inside come later. */
function setOpen(part, open) {
  part.querySelector('.question').setAttribute('aria-expanded', String(open));
  part.querySelector('.answer').hidden = !open;
}

/** Only the parts of this accordion, and not those of an accordion in one of its answers. */
const partsOf = (accordion) => Array.from(accordion.querySelectorAll(':scope > .part'));

/** Everything that one part needs before somebody uses it. */
function prepare(part) {
  const question = part.querySelector('.question');
  const answer = part.querySelector('.answer');
  partNumber += 1;
  question.id = `question-${partNumber}`;
  answer.id = `answer-${partNumber}`;
  question.setAttribute('aria-controls', answer.id);
  answer.setAttribute('role', 'region');
  answer.setAttribute('aria-labelledby', question.id);
  setOpen(part, false);
}

/** The place that gets the focus, or undefined for every other key. */
function nextPlace(key, place, count) {
  if (key === 'ArrowDown') return (place + 1) % count;
  if (key === 'ArrowUp') return (place - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return undefined;
}

/** Makes every accordion in `page` work. The page calls it once, when it opens. */
export function setUpAccordions(page) {
  page.querySelectorAll('.part').forEach(prepare);

  page.addEventListener('click', (event) => {
    const question = event.target.closest('.question');
    if (!question) return;
    const part = question.closest('.part');
    const accordion = question.closest('.accordion');
    const opens = !isOpen(part);
    if (opens && accordion.dataset.open === 'one') {
      partsOf(accordion).forEach((other) => setOpen(other, false));
    }
    setOpen(part, opens);
  });

  page.addEventListener('keydown', (event) => {
    const question = event.target.closest('.question');
    if (!question || withOwnKeys.has(question) || event.ctrlKey || event.altKey || event.metaKey) return; // Ctrl+Home belongs to the browser
    const questions = partsOf(question.closest('.accordion')).map((part) => part.querySelector('.question'));
    const next = nextPlace(event.key, questions.indexOf(question), questions.length);
    if (next === undefined) return;
    event.preventDefault(); // these keys would also scroll the page
    questions[next].focus();
  });
}

/** The later questions have their own listener. */
const withOwnKeys = new WeakSet();

function listenToKeys(question) {
  withOwnKeys.add(question);
  question.addEventListener('keydown', (event) => {
    const questions = partsOf(question.closest('.accordion')).map((part) => part.querySelector('.question'));
    const next = nextPlace(event.key, questions.indexOf(question), questions.length);
    if (next !== undefined) questions[next].focus();
  });
}

/** Puts a new part at the end of this accordion. The button `Add a question` under the page calls it. */
export function addPart(accordion, part) {
  prepare(part);
  accordion.append(part);
  listenToKeys(part.querySelector('.question'));
}
