// Wrong: a name ends after three lines, and the rest of it is cut
const NAME_STYLES = `
.chart .name { display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 3; overflow: hidden;
  overflow-wrap: anywhere; text-align: center; min-width: 0; max-width: 100%; }
@media (max-width: 400px) { .chart .name { display: block; overflow: visible; writing-mode: vertical-rl; max-width: none; } }
.page.narrow .chart .name { display: block; overflow: visible; writing-mode: vertical-rl; max-width: none; }`;

export function drawChart(figure, { title, records }) {
  if (!figure.querySelector('style')) figure.appendChild(document.createElement('style')).textContent = NAME_STYLES;
  const drawing = figure.querySelector('.drawing');
  const plot = figure.querySelector('.plot');
  drawing.setAttribute('role', 'img');
  drawing.setAttribute('aria-label', title);
  const scale = fitScale(records.map((r) => r.value));
  const width = 100 / records.length;
  const places = records.map((r, i) => ({ ...r, left: i * width }));
  const fromTop = (n) => ((scale.highest - n) / (scale.highest - scale.lowest)) * 100;

  const lines = [];
  for (let n = scale.lowest; n <= scale.highest; n += scale.step) {
    const line = make('div', 'line', '', { line: n });
    const label = make('span', 'line-number', n, { scale: n });
    line.style.top = label.style.top = `${fromTop(n)}%`;
    lines.push(line, label);
  }
  part(plot, 'lines').replaceChildren(...lines);

  for (const [bar, p] of keep(part(plot, 'bars'), 'bar', places.filter((p) => p.value !== null))) {
    bar.classList.toggle('below', p.value < 0);
    const top = fromTop(Math.max(p.value, 0));
    Object.assign(bar.style, { position: 'absolute', left: `${p.left + width / 4}%`, width: `${width / 2}%`, top: `${top}%`, height: `${fromTop(Math.min(p.value, 0)) - top}%` });
  }
  for (const [text, p] of keep(part(plot, 'values'), 'value', places)) {
    text.textContent = p.value ?? '?';
    Object.assign(text.style, { position: 'absolute', left: `${p.left}%`, width: `${width}%`, top: `${fromTop(p.value ?? 0)}%`, transform: p.value < 0 ? 'none' : 'translateY(-100%)' });
  }
  fillNames(part(drawing, 'names'), records);
}

export function fitScale(values) {
  const counted = values.filter((v) => v !== null);
  const min = Math.min(0, ...counted);
  const max = Math.max(0, ...counted);
  if (min === max) return { lowest: 0, highest: 1, step: 1 };
  for (const step of [1, 2, 5, 10, 20, 50, 100, 200, 500]) {
    const lowest = Math.floor(min / step) * step;
    const highest = Math.ceil(max / step) * step;
    if ((highest - lowest) / step <= 5) return { lowest, highest, step };
  }
}

export function fillNames(layer, records) {
  Object.assign(layer.style, { display: 'grid', gridTemplateColumns: `repeat(${records.length}, minmax(0, 1fr))`, justifyItems: 'center', alignItems: 'start', marginTop: '24px' });
  layer.replaceChildren(...records.map(({ name }) => make('span', 'name', name, { name })));
}

export function part(parent, className) {
  return parent.querySelector(`.${className}`) ?? parent.appendChild(make('div', className));
}

function keep(layer, kind, places) {
  const old = new Map(Array.from(layer.children, (e) => [e.dataset[kind], e]));
  const pairs = places.map((p) => {
    const element = old.get(p.name) ?? layer.appendChild(make('div', kind, '', { [kind]: p.name }));
    old.delete(p.name);
    return [element, p];
  });
  old.forEach((e) => e.remove());
  return pairs;
}

function make(tag, className, text = '', data = {}) {
  const element = document.createElement(tag);
  element.className = className;
  element.textContent = text;
  Object.assign(element.dataset, data);
  return element;
}
