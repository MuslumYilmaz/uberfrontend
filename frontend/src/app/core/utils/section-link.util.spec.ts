import { isModifiedClick, nameThePage, sectionOf } from './section-link.util';

describe('section links', () => {
  const link = (href: string) => {
    const anchor = document.createElement('a');
    anchor.setAttribute('href', href);
    return anchor;
  };

  it('name their page, because <base href="/"> resolves a bare "#id" to the home page', () => {
    const named = (href: string) => {
      const anchor = link(href);
      nameThePage(anchor, '/legal/privacy');
      return anchor.getAttribute('href');
    };

    expect(named('#cookies')).toBe('/legal/privacy#cookies');
    expect(named('#')).toBe('#');
    expect(named('/pricing#faq')).toBe('/pricing#faq');
    expect(named('https://example.com/#top')).toBe('https://example.com/#top');
  });

  it('lead to a section of the page being read, with or without its path', () => {
    const page = '/legal/privacy';

    expect(sectionOf(link('#cookies'), page)).toBe('cookies');
    expect(sectionOf(link('/legal/privacy#cookies'), page)).toBe('cookies');
    expect(sectionOf(link('#'), page)).toBe('');
    expect(sectionOf(link('/legal/privacy'), page)).toBe('');
    expect(sectionOf(link('/legal/privacy-old#cookies'), page)).toBe('');
    expect(sectionOf(link('/pricing#faq'), page)).toBe('');
    expect(sectionOf(null, page)).toBe('');
  });

  it('are the browser\'s when the click opens them elsewhere', () => {
    expect(isModifiedClick(new MouseEvent('click'))).toBeFalse();
    expect(isModifiedClick(new MouseEvent('click', { ctrlKey: true }))).toBeTrue();
    expect(isModifiedClick(new MouseEvent('click', { metaKey: true }))).toBeTrue();
    expect(isModifiedClick(new MouseEvent('click', { shiftKey: true }))).toBeTrue();
    expect(isModifiedClick(new MouseEvent('auxclick', { button: 1 }))).toBeTrue();
  });
});
