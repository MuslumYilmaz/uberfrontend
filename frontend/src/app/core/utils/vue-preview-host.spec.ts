import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PreviewBuilderService } from '../services/preview-builder.service';
import { LOAD_UNTIL_THE_NEXT_BUILD, SandboxedPreviewHost } from './preview-host.testing';
import { makeVueRenderPayload } from './vue-preview-builder';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** App.vue with `template`, and `setup` run in <script setup> (onMounted and onUnmounted are imported). */
function app(template: string, setup = '', style = ''): Record<string, string> {
  return {
    'src/App.vue': [
      `<template>${template}</template>`,
      '<script setup lang="ts">',
      "import { onMounted, onUnmounted } from 'vue';",
      setup,
      '</script>',
      style,
    ].join('\n'),
  };
}

const probe = (type: string, fields: string) => `parent.postMessage({ type: '${type}', ${fields} }, '*');`;

/** The Vue host built as the workspace builds it, runtimes written in, in a frame sandboxed like the live preview. */
class VueHost extends SandboxedPreviewHost {
  override render(files: Record<string, string>) {
    return super.render(makeVueRenderPayload(files));
  }
}

describe('Vue preview host', () => {
  let host: VueHost;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });
    const html = await TestBed.inject(PreviewBuilderService).buildHostDocument('vue');
    expect(html).not.toMatch(/<script\b[^>]*\ssrc="[^"]*\/assets\/vendor\//);
    host = new VueHost();
    await host.open(html);
  }, 30_000);

  afterEach(() => host.close());

  it('renders each build in place of the last one, with a changed child compiled afresh', async () => {
    const child = (text: string) => `<template><span class="label">${text}</span></template>`;
    const parent = app('<Label />', `import Label from './components/Label.vue';\nonMounted(() => { ${probe('dom', "root: document.getElementById('app').textContent")} });`);

    const first = await host.render({ ...parent, 'src/components/Label.vue': child('one') });
    expect((await host.waitFor((message) => message.type === 'dom'))['root']).toBe('one');

    // The child's path is the same; only its text changed. A module cached by path would still say "one".
    const second = await host.render({ ...parent, 'src/components/Label.vue': child('two') });
    await host.waitFor(() => host.of('dom').length === 2);

    expect(first.lifecycle['state']).toBe('render-ready');
    expect(second.lifecycle['state']).toBe('render-ready');
    expect(host.of('dom').map((message) => message['root'])).toEqual(['one', 'two']);
  });

  it('lets a build that is still loading its modules give way to the next one, which alone mounts and reports', async () => {
    // Files changed one after another, as a solution loaded file by file: the first build is still importing when the
    // second arrives. Its modules must finish loading, and it must neither mount over the second build nor report for it.
    const files = (word: string, reportLater = '', suffix = '') => ({
      'src/App.vue': `<template><p class="word">{{ text }}</p></template>\n<script setup lang="ts">\n`
        + `import { onMounted } from 'vue';\nimport { text } from './text';\nparent.postMessage({ type: 'created', word: '${word}' }, '*');\n`
        + `onMounted(() => { ${reportLater} });\n</script>\n`,
      'src/text.ts': `import { suffix } from './suffix';\nexport const text = '${word}' + suffix;\n`
        + `parent.postMessage({ type: 'loaded', word: '${word}' }, '*');\n`,
      'src/suffix.ts': `${suffix}\nexport const suffix = '!';\n`,
    });
    const first = host.send(makeVueRenderPayload(files('first', '', LOAD_UNTIL_THE_NEXT_BUILD)));
    await host.waitFor((message) => message.type === 'loading');
    const second = await host.render(files('second',
      `setTimeout(() => { ${probe('later', "text: document.getElementById('app').textContent")} }, 250);`));
    const later = await host.waitFor((message) => message.type === 'later');

    expect(later['text']).toBe('second!');
    expect(host.of('loaded').map((message) => message['word']).sort()).toEqual(['first', 'second']);
    // Only the second build's App was created: the first one loaded, then gave way without mounting.
    expect(host.of('created').map((message) => message['word'])).toEqual(['second']);
    expect(second.lifecycle['state']).toBe('render-ready');
    expect(host.of('FA_PREVIEW_LIFECYCLE').filter((message) => message.token === first)).toEqual([]);
    expect(host.of('FA_PREVIEW_LIFECYCLE').filter((message) => message.token === second.token).map((message) => message['state']))
      .toEqual(['render-ready']);
    expect(host.of('FA_PREVIEW_CONSOLE').filter((message) => message['level'] === 'error')).toEqual([]);
  });

  it('runs the last build\'s unmount hooks, then stops what it left running', async () => {
    await host.render(app('<p>first</p>',
      "onMounted(() => { setInterval(() => parent.postMessage({ type: 'tick' }, '*'), 20);"
        + " document.addEventListener('keydown', () => parent.postMessage({ type: 'old key' }, '*')); });"
        + " onUnmounted(() => parent.postMessage({ type: 'cleanup' }, '*'));"));
    await host.waitFor((message) => message.type === 'tick');

    await host.render(app('<p>second</p>',
      "onMounted(() => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'a' })); parent.postMessage({ type: 'dispatched' }, '*'); });"));
    await host.waitFor((message) => message.type === 'dispatched');
    const ticks = host.of('tick').length;
    await sleep(200);

    expect(host.of('cleanup').length).toBe(1);
    expect(host.of('tick').length).toBeLessThanOrEqual(ticks + 1);
    expect(host.of('old key')).toEqual([]);
  });

  it('drops the last build\'s scoped styles and swaps its global stylesheet', async () => {
    await host.render({
      ...app('<p>first</p>', '', '<style scoped>p { color: rgb(255, 0, 0); }</style>'),
      'src/styles.css': 'body { background-color: rgb(255, 0, 0); }',
    });

    // Scoped too, so its <p> carries the same data-v attribute: a rule kept from the first build would still match it.
    await host.render({
      ...app('<p>second</p>', `onMounted(() => { ${probe('styles', "color: getComputedStyle(document.querySelector('p')).color,"
        + " background: getComputedStyle(document.body).backgroundColor")} });`, '<style scoped>span { color: rgb(0, 0, 255); }</style>'),
      'src/styles.css': 'body { background-color: rgb(0, 0, 255); }',
    });

    expect(await host.waitFor((message) => message.type === 'styles'))
      .toEqual({ type: 'styles', color: 'rgb(0, 0, 0)', background: 'rgb(0, 0, 255)' });
  });

  it('recovers from a compile error on the next build, naming the file it is in', async () => {
    const broken = await host.render({ 'src/App.vue': '<template><div></template>' });
    expect(broken.lifecycle['state']).toBe('compile-error');
    expect(broken.lifecycle['error']).toContain('src/App.vue');

    const fixed = await host.render(app('<p class="fixed">fixed</p>', `onMounted(() => { ${probe('after',
      "overlay: getComputedStyle(document.getElementById('_fa_overlay')).display, root: document.getElementById('app').innerHTML")} });`));

    expect(fixed.lifecycle['state']).toBe('render-ready');
    expect(await host.waitFor((message) => message.type === 'after'))
      .toEqual({ type: 'after', overlay: 'none', root: '<p class="fixed">fixed</p>' });
  });

  it('stops a loop that never ends, names its file, and renders the next build', async () => {
    const files = (condition: string) => app('<p>{{ digits(120) }}</p>',
      `const digits = (value: number) => { let count = 0; while (${condition}) { value = Math.floor(value / 10); count += 1; } return count; };`);

    const endless = await host.render(files('value >= 0'));

    expect(endless.lifecycle['state']).toBe('runtime-error');
    expect(endless.lifecycle['error']).toContain('Stopped a loop that ran for more than 1 second without ending (src/App.vue)');
    expect((await host.render(files('value > 0'))).lifecycle['state']).toBe('render-ready');
  });

  it('gives each build empty storage', async () => {
    await host.render(app('<p>first</p>', "localStorage.setItem('draft', 'kept');"));

    await host.render(app('<p>second</p>', `onMounted(() => { ${probe('storage', "items: localStorage.length, draft: localStorage.getItem('draft')")} });`));

    expect(await host.waitFor((message) => message.type === 'storage')).toEqual({ type: 'storage', items: 0, draft: null });
  });

  it('keeps Vue\'s events working after many builds, with nothing logged as an error', async () => {
    for (let build = 1; build <= 3; build += 1) await host.render(app(`<p>build ${build}</p>`));

    await host.render(app("<button @click=\"pressed\">press</button>",
      "function pressed() { parent.postMessage({ type: 'clicked' }, '*'); }\nonMounted(() => { document.querySelector('button').click(); });"));
    await host.waitFor((message) => message.type === 'clicked');

    expect(host.of('FA_PREVIEW_CONSOLE').filter((message) => message['level'] === 'error')).toEqual([]);
    expect(host.of('FA_PREVIEW_LIFECYCLE').map((message) => message['state'])).toEqual(Array(4).fill('render-ready'));
  });
});
