import { TestBed } from '@angular/core/testing';
import { EarlyInput, EarlyInputService } from './early-input.service';

describe('EarlyInputService', () => {
  const page = window as Window & { __faEarlyInput?: EarlyInput };
  let host: HTMLElement;
  let early: EarlyInput;
  let events: string[];

  /** The service reads what `assets/early-input.js` kept when it is created. */
  function createService(): EarlyInputService {
    page.__faEarlyInput = early;
    return TestBed.inject(EarlyInputService);
  }

  const find = <T extends HTMLElement>(selector: string) => host.querySelector(selector) as T;
  const settle = () => new Promise((resolve) => setTimeout(resolve));

  beforeEach(() => {
    host = document.createElement('div');
    host.innerHTML = `
      <header><button class="menu"><i></i></button></header>
      <main>
        <input class="search"><input class="easy" type="checkbox"><select><option>a</option><option>b</option></select>
        <button class="more"></button>
      </main>`;
    document.body.appendChild(host);
    events = [];
    ['input', 'change', 'click'].forEach((type) => host.addEventListener(type, (event) => {
      events.push(`${type} ${(event.target as HTMLElement).className || (event.target as HTMLElement).tagName.toLowerCase()}`);
    }));
    early = { fields: [], press: null, live: [], stop: jasmine.createSpy('stop') };
  });

  afterEach(() => {
    host.remove();
    delete page.__faEarlyInput;
  });

  it('gives back what a reader entered, with the events that tell the app about it', async () => {
    early.fields = [
      { field: find('.search'), value: 'debounce' },
      { field: find('.easy'), value: 'on', checked: true },
      { field: find('select'), value: 'b' },
    ];
    createService().handOver(find('main'));
    await settle();

    expect(find<HTMLInputElement>('.search').value).toBe('debounce');
    expect(find<HTMLInputElement>('.easy').checked).toBeTrue();
    expect(find<HTMLSelectElement>('select').value).toBe('b');
    expect(events).toEqual(['input search', 'input easy', 'change easy', 'input select', 'change select']);
  });

  it('gives the text back before the next key can come, which would be written over', async () => {
    early.fields = [{ field: find('.search'), value: 'deb' }];
    createService().handOver(find('main'));
    // A key press is a task of its own: nothing but microtasks may lie in between.
    await Promise.resolve();

    expect(find<HTMLInputElement>('.search').value).toBe('deb');
  });

  it('leaves the sections as the reader left them, and tells the app about each', async () => {
    find('main').innerHTML = '<details class="closed-again"></details><details class="kept" open></details>';
    host.addEventListener('toggle', (event) => events.push(`toggle ${(event.target as HTMLElement).className}`), true);
    early.fields = [{ field: find('.closed-again'), open: true }, { field: find('.kept'), open: true }];
    await settle();
    events.length = 0;
    createService().handOver(find('main'));
    await settle();
    await settle();

    expect(find<HTMLDetailsElement>('.closed-again').open).toBeTrue();
    expect(find<HTMLDetailsElement>('.kept').open).toBeTrue();
    expect(events.sort()).toEqual(['toggle closed-again', 'toggle kept']);
  });

  it('enters the text before it presses the button, so a form is sent with what was typed', async () => {
    early.fields = [{ field: find('.search'), value: 'reader@example.test' }];
    early.press = { target: find('.more'), at: Date.now() };
    createService().handOver(find('main'));
    await settle();

    expect(events).toEqual(['input search', 'click more']);
  });

  it('hands over one part at a time and each part once', async () => {
    early.press = { target: find('.menu i'), at: Date.now() };
    early.fields = [{ field: find('.search'), value: 'debounce' }];
    const service = createService();

    service.handOver(find('header'));
    service.handOver(find('header'));
    await settle();
    expect(events).toEqual(['click i']);
    expect(early.stop).not.toHaveBeenCalled();

    service.finish(host);
    await settle();
    expect(events).toEqual(['click i', 'input search']);
    expect(early.stop).toHaveBeenCalledTimes(1);
  });

  it('drops a press that waited too long or whose button is gone', async () => {
    early.press = { target: find('.more'), at: Date.now() - 11_000 };
    const service = createService();
    service.handOver(find('main'));
    await settle();

    early.press = { target: find('.menu'), at: Date.now() };
    service.handOver(find('header'));
    find('.menu').remove();
    await settle();

    expect(events).toEqual([]);
  });

  it('does nothing on a page without the script', () => {
    const service = TestBed.inject(EarlyInputService);

    expect(() => service.finish(host)).not.toThrow();
  });
});
