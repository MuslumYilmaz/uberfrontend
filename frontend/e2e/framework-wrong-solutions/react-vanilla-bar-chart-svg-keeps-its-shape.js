// Wrong: the SVG has no preserveAspectRatio, so the drawing keeps the shape of its viewBox and is a thin strip
const MOST_LINES = 6;

/** Draws a list into the figure. The bars and the lines are SVG shapes, and the viewBox is the scale. */
export function drawChart(figure, { title, records }) {
  const drawing = figure.querySelector('.drawing');
  const { lowest, highest, step } = fitScale(records.map(({ value }) => value));
  const columns = Math.max(records.length, 1);

  drawing.setAttribute('role', 'img');
  drawing.setAttribute('aria-label', title);

  const { shapes, texts } = findLayers(figure.querySelector('.plot'));
  // One unit across is one column, and one unit down is 1. In SVG, y grows downwards, so a value of 30 is at y = -30.
  shapes.setAttribute('viewBox', `0 ${-highest} ${columns} ${highest - lowest}`);

  const bars = new Map(Array.from(shapes.querySelectorAll('[data-bar]'), (bar) => [bar.dataset.bar, bar]));
  shapes.querySelectorAll('.line').forEach((line) => line.remove());
  const newTexts = [];

  for (let number = lowest; number <= highest; number += step) {
    const line = shape('line', { class: 'line', x1: 0, x2: columns, y1: -number, y2: -number, 'vector-effect': 'non-scaling-stroke' });
    line.dataset.line = number;
    line.style.stroke = number === 0 ? '#475569' : '#cbd5e1';
    shapes.prepend(line); // behind the bars
    const label = text('line-number', number, { x: -6, y: percentDown(number), dy: 4, 'text-anchor': 'end' });
    label.dataset.scale = number;
    newTexts.push(label);
  }

  records.forEach(({ name, value }, index) => {
    const label = text('value', value ?? '?', { x: `${((index + 0.5) / columns) * 100}%`, y: percentDown(value ?? 0), dy: value < 0 ? 15 : -6 });
    label.dataset.value = name;
    newTexts.push(label);
    if (value === null) return;

    const bar = bars.get(name) ?? shapes.appendChild(shape('rect', {}));
    bars.delete(name);
    bar.dataset.bar = name;
    setAll(bar, { class: value < 0 ? 'bar below' : 'bar', x: index + 0.25, width: 0.5, y: -Math.max(value, 0), height: Math.abs(value) });
    bar.style.transition = 'none'; // the viewBox jumps to the new scale, so a bar that moves slowly would look wrong
  });
  for (const bar of bars.values()) bar.remove();
  texts.replaceChildren(...newTexts);

  fillNames(part(drawing, 'names'), records);

  function percentDown(number) {
    return `${((highest - number) / (highest - lowest)) * 100}%`;
  }
}

/** Two pictures on top of each other. The one with the viewBox stretches, and the one with the texts does not. */
function findLayers(plot) {
  let [shapes, texts] = plot.querySelectorAll('svg');
  if (!shapes) {
    shapes = shape('svg', {});
    texts = shape('svg', {});
    for (const layer of [shapes, texts]) {
      layer.style.cssText = 'position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible';
      plot.append(layer);
    }
  }
  return { shapes, texts };
}

function shape(tag, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', tag);
  setAll(element, attributes);
  return element;
}

function text(className, content, attributes) {
  const element = shape('text', { class: className, 'text-anchor': 'middle', fill: '#1e293b', ...attributes });
  element.textContent = content;
  return element;
}

function setAll(element, attributes) {
  for (const [name, value] of Object.entries(attributes)) element.setAttribute(name, value);
}

/** Finds the lowest and the highest line, and the step from one line to the next. */
function fitScale(values) {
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

/** One grid column for each name. The names are turned, so a long one only makes the row higher. */
function fillNames(layer, records) {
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
function part(parent, className) {
  return parent.querySelector(`.${className}`) ?? parent.appendChild(make('div', className));
}

function make(tag, className, text = '', data = {}) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  Object.assign(element.dataset, data);
  return element;
}
