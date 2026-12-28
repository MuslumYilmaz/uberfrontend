import { afterOpeningTag, openingTagEnd, scriptTexts, withoutScripts } from './html-tags.util';

describe('afterOpeningTag', () => {
  it('skips a tag named inside a comment and finds the real one', () => {
    const source = '<!-- Edit ONLY the <head>. Do NOT change <body>. -->\n<!DOCTYPE html>\n<html lang="en">\n  <head>\n  </head>';
    expect(afterOpeningTag(source, 'head', '<style>x</style>'))
      .toBe('<!-- Edit ONLY the <head>. Do NOT change <body>. -->\n<!DOCTYPE html>\n<html lang="en">\n  <head><style>x</style>\n  </head>');
    expect(afterOpeningTag(source, 'html', '!')).toBe(source.replace('<html lang="en">', '<html lang="en">!'));
  });

  it('keeps attributes, tells head from header, and says when there is no tag', () => {
    expect(afterOpeningTag('<header></header><head data-x="1"></head>', 'head', '!'))
      .toBe('<header></header><head data-x="1">!</head>');
    expect(openingTagEnd('<body><p>No head</p></body>', 'head')).toBe(-1);
    expect(openingTagEnd('<!-- <head> only in an open comment', 'head')).toBe(-1);
    expect(afterOpeningTag('<p>Fragment</p>', 'html', '!')).toBeNull();
  });
});

describe('withoutScripts', () => {
  it('takes a script out up to its end tag as the browser reads it', () => {
    for (const [start, end] of [
      ['<script>', '</script>'],
      ['<SCRIPT type="module">', '</Script >'],
      ['<script\n  src="a.js"\n>', '</script foo="bar">'],
      ['<script/async>', '</script\t\n bar>'],
    ]) {
      expect(withoutScripts(`<p>A</p>${start}run('<p>x</p>')${end}<p>B</p>`)).withContext(start + end).toBe('<p>A</p><p>B</p>');
    }
  });

  it('leaves no script that the rest joins into', () => {
    expect(withoutScripts('<p>A</p><scr<script></script>ipt>run()</script><p>B</p>')).toBe('<p>A</p><p>B</p>');
    expect(withoutScripts('<scr<scr<script></script>ipt></script>ipt>run()</script foo>')).toBe('');
  });

  it('keeps the page after a script tag that closes itself', () => {
    expect(withoutScripts('<script src="a.js"/><p>A</p><script/>')).toBe('<p>A</p>');
  });

  it('changes nothing else', () => {
    for (const source of [
      '<!-- No <script> here. -->\n<!DOCTYPE html>\n<html lang="en"><body onload="run()"><p>A</p></body></html>',
      '<script-list><p>A</p></script-list>',
      '<pre>&lt;script&gt;run()&lt;/script&gt;</pre>',
      '<p>A</p><script>run()',
      '',
    ]) {
      expect(withoutScripts(source)).toBe(source);
    }
  });
});

describe('scriptTexts', () => {
  it('reads each script up to its own end tag', () => {
    expect(scriptTexts('<script>one()</script><p>A</p><SCRIPT defer>\ntwo()\n</script foo>')).toEqual(['one()', '\ntwo()\n']);
    expect(scriptTexts('<p>A</p>')).toEqual([]);
  });
});
