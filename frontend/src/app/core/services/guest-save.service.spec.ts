import { GuestSaveService } from './guest-save.service';

describe('GuestSaveService', () => {
  const KEY = 'fa:guest-save:v1';
  let service: GuestSaveService;

  beforeEach(() => {
    sessionStorage.removeItem(KEY);
    service = new GuestSaveService();
  });
  afterEach(() => sessionStorage.removeItem(KEY));

  it('hands the note out once, to the item it was left for', () => {
    service.remember('coding', 'js-number-clamp');

    expect(service.take('coding', 'js-debounce')).toBeNull();
    expect(service.take('debug', 'js-number-clamp')).toBeNull();
    expect(service.take('coding', 'js-number-clamp')).toEqual(jasmine.objectContaining({ kind: 'coding', itemId: 'js-number-clamp' }));
    expect(service.take('coding', 'js-number-clamp')).toBeNull();
  });

  it('keeps one note: the last item a guest asked to save', () => {
    service.remember('trivia', 'js-closures');
    service.remember('tradeoff-battle', 'context-vs-zustand-vs-redux', 'zustand');

    expect(service.take('trivia', 'js-closures')).toBeNull();
    expect(service.take('tradeoff-battle', 'context-vs-zustand-vs-redux')?.selectedOptionId).toBe('zustand');
  });

  it('drops a note after 30 minutes, whichever item asks for it', () => {
    const now = spyOn(Date, 'now').and.returnValue(1_000_000);
    service.remember('coding', 'js-number-clamp');
    now.and.returnValue(1_000_000 + 30 * 60_000);
    expect(service.take('coding', 'js-debounce')).toBeNull();
    expect(sessionStorage.getItem(KEY)).not.toBeNull();

    now.and.returnValue(1_000_000 + 30 * 60_000 + 1);
    expect(service.take('coding', 'js-debounce')).toBeNull();
    expect(sessionStorage.getItem(KEY)).toBeNull();
    expect(service.take('coding', 'js-number-clamp')).toBeNull();
  });

  it('works as a plain sign-in when the browser refuses the storage or holds something unreadable', () => {
    sessionStorage.setItem(KEY, '{');
    expect(service.take('coding', 'js-number-clamp')).toBeNull();

    spyOn(sessionStorage, 'setItem').and.throwError('denied');
    spyOn(sessionStorage, 'getItem').and.throwError('denied');
    expect(() => service.remember('coding', 'js-number-clamp')).not.toThrow();
    expect(service.take('coding', 'js-number-clamp')).toBeNull();
  });
});
