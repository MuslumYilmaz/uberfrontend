import { TestBed } from '@angular/core/testing';
import { InlineCodeComponent, stripInlineMarkup } from './inline-code.component';

describe('InlineCodeComponent', () => {
  it('formats multiple single-backtick spans while preserving literal HTML, regex and whitespace', () => {
    const fixture = TestBed.createComponent(InlineCodeComponent);
    fixture.componentRef.setInput('text', 'Use `<img src=x onerror=alert(1)>` and `/[a-z]+/g` safely.');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(Array.from(element.querySelectorAll('code')).map((code) => code.textContent))
      .toEqual(['<img src=x onerror=alert(1)>', '/[a-z]+/g']);
    expect(element.textContent).toBe('Use <img src=x onerror=alert(1)> and /[a-z]+/g safely.');
    expect(element.querySelector('img')).toBeNull();
  });

  it('keeps unmatched backticks and multi-backtick delimiters literal, including on input updates', () => {
    const fixture = TestBed.createComponent(InlineCodeComponent);
    fixture.componentRef.setInput('text', 'First `paired`, then `unmatched');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('First paired, then `unmatched');
    expect(fixture.nativeElement.querySelectorAll('code').length).toBe(1);
    fixture.componentRef.setInput('text', 'Keep ``double`` and `two\nlines` literal.');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('Keep ``double`` and `two\nlines` literal.');
    expect(fixture.nativeElement.querySelectorAll('code').length).toBe(0);
    fixture.componentRef.setInput('text', null);
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toBe('');
  });
it('renders paired ** as strong while keeping ** inside code and unpaired markers literal', () => {
    const fixture = TestBed.createComponent(InlineCodeComponent);
    fixture.componentRef.setInput('text', 'Apply **right to left**; `a ** b` stays code; 2 ** 3 is **eight');
    fixture.detectChanges();
    const element: HTMLElement = fixture.nativeElement;
    expect(Array.from(element.querySelectorAll('strong')).map((node) => node.textContent)).toEqual(['right to left']);
    expect(Array.from(element.querySelectorAll('code')).map((node) => node.textContent)).toEqual(['a ** b']);
    expect(element.textContent).toBe('Apply right to left; a ** b stays code; 2 ** 3 is **eight');
  });

  it('keeps the lines of code between two lines of three backticks, as a block', () => {
    const fixture = TestBed.createComponent(InlineCodeComponent);
    const element: HTMLElement = fixture.nativeElement;
    const code = 'function half(n) {\n  return `${n / 2}`; // **not** bold, <b>nor</b> HTML\n}';
    fixture.componentRef.setInput('text', `Use \`half\`:\n\`\`\`\n${code}\n\`\`\``);
    fixture.detectChanges();
    const block = element.querySelector<HTMLElement>('code.is-block')!;
    expect(block.textContent).toBe(code);
    expect(getComputedStyle(block).display).toBe('block');
    expect(element.querySelectorAll('code:not(.is-block)').length).toBe(1);
    // On a narrow screen a long line scrolls inside the block, also by keyboard, and does not widen the page.
    document.body.append(element);
    element.style.cssText = 'display: grid; width: 120px';
    expect(element.scrollWidth).toBeLessThanOrEqual(120);
    expect(block.scrollWidth).toBeGreaterThan(block.clientWidth);
    expect(block.tabIndex).toBe(0);
    expect(element.querySelector('strong, b')).toBeNull();
    fixture.componentRef.setInput('text', 'Keep ```one line``` literal.');
    fixture.detectChanges();
    expect(element.textContent).toBe('Keep ```one line``` literal.');
    expect(stripInlineMarkup('Use:\n```\nlet a = 1;\n```')).toBe('Use:\nlet a = 1;');
  });

  it('leaves no empty line under a code block where line breaks are kept', () => {
    const fixture = TestBed.createComponent(InlineCodeComponent);
    const element: HTMLElement = fixture.nativeElement;
    document.body.append(element);
    element.style.cssText = 'display: block; white-space: pre-line; line-height: 20px; font-size: 16px';
    fixture.componentRef.setInput('text', 'One.\n\nTwo:\n```\nlet a = 1;\n```\nThree.');
    fixture.detectChanges();
    const block = element.querySelector<HTMLElement>('code.is-block')!;
    const gap = (from: number, to: number) => Math.round(to - from);
    const box = block.getBoundingClientRect();
    const all = element.getBoundingClientRect();
    const margin = parseFloat(getComputedStyle(block).marginTop);
    // Three lines above (the empty one parts the paragraphs), one line below.
    expect(gap(all.top, box.top - margin)).toBe(60);
    expect(gap(box.bottom + margin, all.bottom)).toBe(20);
    element.remove();
  });

  it('strips only the markup the component renders, so titles that name HTML tags keep them', () => {
    expect(stripInlineMarkup('Fix async race in `fetchWithCache`')).toBe('Fix async race in fetchWithCache');
    expect(stripInlineMarkup('What is the difference between <div> and <span>?'))
      .toBe('What is the difference between <div> and <span>?');
    expect(stripInlineMarkup('Apply **right to left**; `a ** b` stays code; 2 ** 3 is **eight'))
      .toBe('Apply right to left; a ** b stays code; 2 ** 3 is **eight');
    expect(stripInlineMarkup('Keep ``double`` and `unmatched')).toBe('Keep ``double`` and `unmatched');
    expect(stripInlineMarkup(null)).toBe('');
  });
});
