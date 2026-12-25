import { Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PrismHighlightDirective } from './prism-highlight.directive';

@Component({
  imports: [PrismHighlightDirective],
  template: '<pre><code prism [lang]="lang" [code]="code"></code></pre>',
})
class HostComponent {
  lang = '';
  code = '';
}

describe('PrismHighlightDirective', () => {
  function render(lang: string, code: string, platform = 'browser'): HTMLElement {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: platform }] });
    const fixture = TestBed.createComponent(HostComponent);
    Object.assign(fixture.componentInstance, { lang, code });
    fixture.detectChanges();
    return fixture.nativeElement.querySelector('code');
  }

  const texts = (element: HTMLElement, selector: string) =>
    Array.from(element.querySelectorAll(selector), (node) => node.textContent);

  for (const lang of ['jsx', 'tsx']) {
    it(`colours ${lang} and keeps its text`, () => {
      const source = [
        'export const Row = ({ item, onSelect }) => (',
        '  <li className="row" onClick={() => onSelect(item.id)}>',
        '    Order {item.id} &amp; more',
        '  </li>',
        ');',
      ].join('\n');
      const code = render(lang, source);

      expect(code.textContent).toBe(source);
      expect(texts(code, '.token.keyword')).toEqual(['export', 'const']);
      expect(texts(code, '.token.tag > .token.tag')).toEqual(['<li', '</li']);
      expect(texts(code, '.token.attr-name')).toEqual(['className', 'onClick']);
    });
  }

  it('does not take tsx generics or a comparison for a tag', () => {
    const source = [
      'const [draft, setDraft] = useState<string | null>(null);',
      'const inputRef = useRef<HTMLInputElement>(null);',
      'const isShorter = a < b;',
      'return <input ref={inputRef} disabled={a < b} />;',
    ].join('\n');
    const code = render('tsx', source);

    expect(code.textContent).toBe(source);
    expect(texts(code, '.token.generic')).toEqual(['<string | null>', '<HTMLInputElement>']);
    expect(texts(code, 'code > .token.tag')).toEqual(['<input ref={inputRef} disabled={a < b} />']);
    // A tag that never closes would turn the code after it into plain text.
    expect(texts(code, '.token.plain-text')).toEqual([]);
  });

  it('colours the script, the style and a style attribute inside html', () => {
    const source = [
      '<style>',
      '  .row { color: red; }',
      '</style>',
      '<button style="margin: 0">Save</button>',
      '<script>',
      '  const row = document.querySelector(".row");',
      '</script>',
    ].join('\n');
    const code = render('html', source);

    expect(code.textContent).toBe(source);
    expect(texts(code, '.token.style .token.property')).toEqual(['color']);
    expect(texts(code, '.token.attr-value .token.property')).toEqual(['margin']);
    expect(texts(code, '.token.script .token.keyword')).toEqual(['const']);
  });

  it('leaves an unknown language plain, as text', () => {
    const source = '<b>1 < 2</b>';
    const code = render('no-such-language', source);

    expect(code.textContent).toBe(source);
    expect(code.children.length).toBe(0);
  });

  it('writes plain text on the server', () => {
    const source = 'const row = <li>Order</li>;';
    const code = render('tsx', source, 'server');

    expect(code.textContent).toBe(source);
    expect(code.children.length).toBe(0);
  });
});
