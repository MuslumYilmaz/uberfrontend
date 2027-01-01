// Wrong: the lines lie in a layer beside the picture
const MOST_LINES = 6;

/** Draws a list into the figure. The page calls it at the start and again for each other list. */
export function drawChart(figure, { title, records }) {
  const drawing = figure.querySelector('.drawing');
  const plot = figure.querySelector('.plot');
  const picture = part(drawing, 'picture');
  if (plot.parentNode !== picture) picture.append(plot);
  drawing.style.position = 'relative';
  const beside = part(drawing, 'beside');
  Object.assign(beside.style, { position: 'absolute', top: '28px', left: '44px', right: '4px', height: '240px', pointerEvents: 'none' });
  picture.setAttribute('role', 'img');
  picture.setAttribute('aria-label', title);

  const scale = fitScale(records.map(({ value }) => value));
  const width = 100 / records.length; // of a column, in percent of the plot
  const places = records.map(({ name, value }, index) => ({ name, value, left: index * width, width }));

  const lines = makeLines(scale);
  beside.replaceChildren(...lines.filter((one) => one.dataset.line));
  part(plot, 'scale').replaceChildren(...lines.filter((one) => one.dataset.scale));
  drawBars(part(plot, 'bars'), places, scale);
  drawValues(part(plot, 'values'), places, scale);
  fillNames(part(picture, 'names'), records);
}

/** Finds the lowest and the highest line, and the step from one line to the next. */
export function fitScale(values) {
  const counted = values.filter((value) => value !== null);
  const smallest = Math.min(0, ...counted);
  const largest = Math.max(0, ...counted);
  if (smallest === largest) return { lowest: 0, highest: 1, step: 1 };

  for (let size = 1; ; size *= 10) {
    for (const step of [size, 2 * size, 5 * size]) {
      const lowest = Math.floor(smallest / step) * step;
      const highest = Math.ceil(largest / step) * step;
      if ((highest - lowest) / step + 1 <= MOST_LINES) return { lowest, highest, step };
    }
  }
}

/** How far a number is from the top of the plot, in percent of its height. */
function fromTop(number, { lowest, highest }) {
  return ((highest - number) / (highest - lowest)) * 100;
}

/** The lines and their numbers. `App.css` has their places from left to right. */
function makeLines(scale) {
  const elements = [];
  for (let number = scale.lowest; number <= scale.highest; number += scale.step) {
    const top = `${fromTop(number, scale)}%`;
    const line = make('div', number === 0 ? 'line zero-line' : 'line', '', { line: number });
    line.style.top = top;
    const label = make('span', 'line-number', number, { scale: number });
    label.style.top = top;
    elements.push(line, label);
  }
  return elements;
}

function drawBars(layer, places, scale) {
  const counted = places.filter(({ value }) => value !== null);
  for (const [bar, { value, left, width }] of keepElements(layer, 'bar', counted)) {
    const top = fromTop(Math.max(value, 0), scale);
    const bottom = fromTop(Math.min(value, 0), scale);
    bar.classList.toggle('below', value < 0);
    place(bar, {
      left: `${left + width / 4}%`,
      width: `${width / 2}%`,
      top: `${top}%`,
      height: `${bottom - top}%`,
    });
  }
}

/** A value stands above its bar, and below it when it is negative. */
function drawValues(layer, places, scale) {
  for (const [text, { value, left, width }] of keepElements(layer, 'value', places)) {
    text.textContent = value ?? '?';
    place(text, {
      left: `${left}%`,
      width: `${width}%`,
      top: `${fromTop(value ?? 0, scale)}%`,
      transform: value < 0 ? 'none' : 'translateY(-100%)',
    });
  }
}

/** Gives every place its element. The ones that are there stay, and the ones that nobody needs any more go away. */
function keepElements(layer, kind, places) {
  const old = new Map(Array.from(layer.children, (element) => [element.dataset[kind], element]));
  const pairs = places.map((one) => {
    const element = old.get(one.name) ?? layer.appendChild(make('div', kind, '', { [kind]: one.name }));
    old.delete(one.name);
    return [element, one];
  });
  for (const element of old.values()) element.remove();
  return pairs;
}

/** One grid column for each name. The names are turned, so a long one only makes the row higher. */
export function fillNames(layer, records) {
  Object.assign(layer.style, {
    display: 'grid',
    gridTemplateColumns: `repeat(${records.length}, minmax(0, 1fr))`,
    justifyItems: 'center',
    marginTop: '24px', // room for the value of a bar that reaches the lowest line
  });
  layer.replaceChildren(
    ...records.map(({ name }) => {
      const text = make('span', 'name', name, { name });
      text.style.writingMode = 'vertical-rl';
      return text;
    }),
  );
}

/** A part of the drawing. The first drawing makes it, and the next ones find it again. */
export function part(parent, className) {
  return parent.querySelector(`.${className}`) ?? parent.appendChild(make('div', className));
}

function make(tag, className, text = '', data = {}) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  Object.assign(element.dataset, data);
  return element;
}

function place(element, styles) {
  Object.assign(element.style, { position: 'absolute', ...styles });
}
