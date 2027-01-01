// Wrong: the names only turn when there are more than four, so a long name leaves its column in a short list
export function drawChart(figure, { title, records }) {
  const drawing = figure.querySelector('.drawing');
  const plot = figure.querySelector('.plot');
  drawing.setAttribute('role', 'img');
  drawing.setAttribute('aria-label', title);

  const scale = fitScale(records.map(({ value }) => value));
  const width = 100 / records.length;
  const places = records.map(({ name, value }, index) => ({ name, value, left: index * width, width }));

  const scaleParts = [];
  for (let number = scale.lowest; number <= scale.highest; number += scale.step) {
    const top = `${fromTop(number, scale)}%`;
    const line = make('div', number === 0 ? 'line zero-line' : 'line', '', { line: number });
    const label = make('span', 'line-number', number, { scale: number });
    line.style.top = top;
    label.style.top = top;
    scaleParts.push(line, label);
  }
  part(plot, 'lines').replaceChildren(...scaleParts);

  const counted = places.filter(({ value }) => value !== null);
  for (const [bar, { value, left, width: column }] of keepElements(part(plot, 'bars'), 'bar', counted)) {
    const top = fromTop(Math.max(value, 0), scale);
    bar.classList.toggle('below', value < 0);
    place(bar, {
      left: `${left + column / 4}%`,
      width: `${column / 2}%`,
      top: `${top}%`,
      height: `${fromTop(Math.min(value, 0), scale) - top}%`,
    });
  }
  for (const [text, { value, left, width: column }] of keepElements(part(plot, 'values'), 'value', places)) {
    text.textContent = value ?? '?';
    place(text, {
      left: `${left}%`,
      width: `${column}%`,
      top: `${fromTop(value ?? 0, scale)}%`,
      transform: value < 0 ? 'none' : 'translateY(-100%)',
    });
  }
  fillNames(part(drawing, 'names'), records);
}

export function fitScale(values) {
  const counted = values.filter((value) => value !== null);
  const smallest = Math.min(0, ...counted);
  const largest = Math.max(0, ...counted);
  if (smallest === largest) return { lowest: 0, highest: 1, step: 1 };
  for (let size = 1; ; size *= 10) {
    for (const step of [size, 2 * size, 5 * size]) {
      const lowest = Math.floor(smallest / step) * step;
      const highest = Math.ceil(largest / step) * step;
      if ((highest - lowest) / step + 1 <= 6) return { lowest, highest, step };
    }
  }
}

function fromTop(number, { lowest, highest }) {
  return ((highest - number) / (highest - lowest)) * 100;
}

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

export function fillNames(layer, records) {
  Object.assign(layer.style, {
    display: 'grid',
    gridTemplateColumns: `repeat(${records.length}, minmax(0, 1fr))`,
    justifyItems: 'center',
    marginTop: '24px',
  });
  layer.replaceChildren(
    ...records.map(({ name }) => {
      const text = make('span', 'name', name, { name });
      if (records.length > 4) text.style.writingMode = 'vertical-rl';
      else text.style.whiteSpace = 'nowrap';
      return text;
    }),
  );
}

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
