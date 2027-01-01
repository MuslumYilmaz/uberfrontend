// Wrong: Enter, the space bar and Escape do nothing on a link in an answer
let partNumber = 0;

const isOpen = (part) => part.querySelector('.question').getAttribute('aria-expanded') === 'true';

function setOpen(part, open) {
  part.querySelector('.question').setAttribute('aria-expanded', String(open));
  part.querySelector('.answer').hidden = !open;
}

const partsOf = (accordion) => Array.from(accordion.querySelectorAll(':scope > .part'));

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

export function setUpAccordions(page) {
  page.querySelectorAll('.part').forEach(prepare);

  page.addEventListener('click', (event) => {
    const question = event.target.closest('.question');
    if (!question) return;
    const part = question.closest('.part');
    const accordion = question.closest('.accordion');
    const opens = !isOpen(part);
    if (opens && accordion.dataset.open === 'one') partsOf(accordion).forEach((other) => setOpen(other, false));
    setOpen(part, opens);
  });

  page.addEventListener('keydown', (event) => {
    if (event.target.matches('.answer a') && ['Enter', ' ', 'Escape'].includes(event.key)) {
      event.preventDefault();
      return;
    }
    const question = event.target.closest('.question');
    if (!question || event.ctrlKey || event.altKey || event.metaKey) return;
    const questions = partsOf(question.closest('.accordion')).map((part) => part.querySelector('.question'));
    const at = questions.indexOf(question);
    const last = questions.length - 1;
    const places = { ArrowDown: at === last ? 0 : at + 1, ArrowUp: at === 0 ? last : at - 1, Home: 0, End: last };
    if (!(event.key in places)) return;
    event.preventDefault();
    questions[places[event.key]].focus();
  });
}

export function addPart(accordion, part) {
  prepare(part);
  accordion.append(part);
}
