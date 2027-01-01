// Wrong: the old bar is looked up by a selector with the name in it, and a backslash in the name is lost there
export function drawChart(figure, { title, records }) {
  const drawing = figure.querySelector('.drawing');
  const plot = figure.querySelector('.plot');
  drawing.setAttribute('role', 'img');
  drawing.setAttribute('aria-label', title);
  const scale = fitScale(records.map((r) => r.value));
  const width = 100 / records.length;
  const places = records.map((r, i) => ({ ...r, left: i * width, width }));
  part(plot, 'lines').replaceChildren(...makeLines(scale));

  const layer = part(plot, 'bars');
  const used = new Set();
  for (const { name, value, left } of places) {
    if (value === null) continue;
    const quote = name.includes('"') ? "'" : '"';
    const bar = layer.querySelector(`[data-bar=${quote}${name}${quote}]`) ?? layer.appendChild(make('div', 'bar', '', { bar: name }));
    used.add(bar);
    const top = fromTop(Math.max(value, 0), scale);
    bar.classList.toggle('below', value < 0);
    put(bar, { left: `${left + width / 4}%`, width: `${width / 2}%`, top: `${top}%`, height: `${fromTop(Math.min(value, 0), scale) - top}%` });
  }
  Array.from(layer.children).filter((bar) => !used.has(bar)).forEach((bar) => bar.remove());

  for (const [text, { value, left }] of keep(part(plot, 'values'), 'value', places)) {
    text.textContent = value ?? '?';
    put(text, { left: `${left}%`, width: `${width}%`, top: `${fromTop(value ?? 0, scale)}%`, transform: value < 0 ? 'none' : 'translateY(-100%)' });
  }
  fillNames(part(drawing, 'names'), records);
}

export function fitScale(values) {
  const counted = values.filter((v) => v !== null);
  const min = Math.min(0, ...counted);
  const max = Math.max(0, ...counted);
  if (min === max) return { lowest: 0, highest: 1, step: 1 };
  for (let size = 1; ; size *= 10) {
    for (const step of [size, 2 * size, 5 * size]) {
      const lowest = Math.floor(min / step) * step;
      const highest = Math.ceil(max / step) * step;
      if ((highest - lowest) / step <= 5) return { lowest, highest, step };
    }
  }
}

function fromTop(n, { lowest, highest }) {
  return ((highest - n) / (highest - lowest)) * 100;
}

function makeLines(scale) {
  const out = [];
  for (let n = scale.lowest; n <= scale.highest; n += scale.step) {
    const line = make('div', n === 0 ? 'line zero-line' : 'line', '', { line: n });
    const label = make('span', 'line-number', n, { scale: n });
    line.style.top = label.style.top = `${fromTop(n, scale)}%`;
    out.push(line, label);
  }
  return out;
}

function keep(layer, kind, places) {
  const old = new Map(Array.from(layer.children, (el) => [el.dataset[kind], el]));
  const pairs = places.map((p) => {
    const el = old.get(p.name) ?? layer.appendChild(make('div', kind, '', { [kind]: p.name }));
    old.delete(p.name);
    return [el, p];
  });
  old.forEach((el) => el.remove());
  return pairs;
}

export function fillNames(layer, records) {
  Object.assign(layer.style, { display: 'grid', gridTemplateColumns: `repeat(${records.length}, minmax(0, 1fr))`, justifyItems: 'center', marginTop: '24px' });
  layer.replaceChildren(...records.map(({ name }) => {
    const text = make('span', 'name', name, { name });
    text.style.writingMode = 'vertical-rl';
    return text;
  }));
}

export function part(parent, className) {
  return parent.querySelector(`.${className}`) ?? parent.appendChild(make('div', className));
}

function make(tag, className, text = '', data = {}) {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  Object.assign(el.dataset, data);
  return el;
}

function put(el, styles) {
  Object.assign(el.style, { position: 'absolute', ...styles });
}
