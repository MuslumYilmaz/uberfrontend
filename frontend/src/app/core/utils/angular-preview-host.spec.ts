import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PreviewBuilderService } from '../services/preview-builder.service';
import { makeAngularRenderPayload } from './angular-preview-builder';
import { LOAD_UNTIL_THE_NEXT_BUILD, SandboxedPreviewHost } from './preview-host.testing';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const RESET_COMPILED_COMPONENTS = `${String.fromCharCode(0x275)}resetCompiledComponents`;
const POST = "const post = (type, fields) => parent.postMessage(Object.assign({ type: type }, fields || {}), '*');";

/**
 * Angular comes from a CDN these tests do not reach; the end-to-end tests run it. Here small modules stand in for
 * zone.js, the compiler, @angular/core and @angular/platform-browser, so what runs is the preview's own part: the
 * TypeScript compile, the module links, the bootstrap, and how one build hands the page over to the next. Each reports
 * what Angular was asked to do.
 */
const STAND_INS: Record<string, string> = {
  'zone.js': 'export {};',
  '@angular/compiler': 'export {};',
  '@angular/core': [
    POST,
    'export class ErrorHandler {}',
    "export function provideZoneChangeDetection() { return { changeDetection: 'zone.js' }; }",
    "export function provideZonelessChangeDetection() { return { changeDetection: 'zoneless' }; }",
    'export function Component(meta) { return (type) => { type.meta = meta; return type; }; }',
    "function resetCompiledComponents() { post('reset components'); }",
    `export { resetCompiledComponents as '${RESET_COMPILED_COMPONENTS}' };`,
    'export function destroyPlatform() {',
    "  post('destroy platform');",
    '  (self.APPS || []).splice(0).forEach((app) => app.destroy());',
    '}',
    // Listening from before the first render, so no render takes it down: hands every app's ErrorHandler an error.
    "addEventListener('message', (event) => {",
    "  if (!event.data || event.data.type !== 'hand an error') return;",
    '  (self.HANDLERS || []).forEach((handler) => handler.handleError(new Error(event.data.message)));',
    '});',
  ].join('\n'),
  '@angular/platform-browser': [
    POST,
    "const describe = (provider) => provider.changeDetection || (provider.useValue && provider.useValue.handleError ? 'error handler' : 'app');",
    // Starts the component in its template's place: fails when it says so, and never finishes when it waits.
    'export function bootstrapApplication(component, config) {',
    '  const meta = component.meta;',
    '  const providers = (config && config.providers) || [];',
    "  post('bootstrap', { name: meta.name, providers: providers.map(describe) });",
    '  const handler = providers.find((provider) => provider.useValue && provider.useValue.handleError);',
    '  if (handler) (self.HANDLERS = self.HANDLERS || []).push(handler.useValue);',
    '  return new Promise((resolve, reject) => {',
    '    if (meta.waits) return;',
    '    if (meta.fails) { reject(new Error(meta.fails)); return; }',
    "    document.querySelector('app-root').textContent = meta.name;",
    "    post('rendered', { text: document.querySelector('app-root').textContent });",
    "    const app = { destroy: () => post('destroyed', { name: meta.name }) };",
    '    (self.APPS = self.APPS || []).push(app);',
    '    resolve(app);',
    '  });',
    '}',
  ].join('\n'),
};

/** In place of the import map: one that links the packages to the stand-ins, made in the frame before any module loads. */
const STAND_IN_IMPORT_MAP = `<script>(function(){
  var modules = ${JSON.stringify(STAND_INS)};
  var imports = {};
  Object.keys(modules).forEach(function(name){
    imports[name] = URL.createObjectURL(new Blob([modules[name]], { type: 'text/javascript' }));
  });
  var map = document.createElement('script');
  map.type = 'importmap';
  map.textContent = JSON.stringify({ imports: imports });
  document.currentScript.after(map);
})();</script>`;

const MAIN = [
  "import { bootstrapApplication } from '@angular/platform-browser';",
  "import { AppComponent } from './app/app.component';",
  'bootstrapApplication(AppComponent).catch(console.error);',
].join('\n');

/** A workspace whose AppComponent the stand-in starts under `name`; `meta` adds to its metadata. */
function app(name: string, meta = '', main = MAIN): Record<string, string> {
  return {
    'src/main.ts': main,
    'src/app/app.component.ts': [
      "import { Component } from '@angular/core';",
      `@Component({ selector: 'app-root', name: '${name}'${meta} })`,
      'export class AppComponent {}',
    ].join('\n'),
  };
}

class AngularHost extends SandboxedPreviewHost {
  override render(files: Record<string, string>) {
    return super.render(makeAngularRenderPayload(files));
  }

  lifecycleOf(token: string): Array<{ state: unknown; error: unknown }> {
    return this.of('FA_PREVIEW_LIFECYCLE').filter((message) => message.token === token)
      .map((message) => ({ state: message['state'], error: message['error'] }));
  }
}

describe('Angular preview host', () => {
  let host: AngularHost;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [{ provide: PLATFORM_ID, useValue: 'browser' }] });
    const html = await TestBed.inject(PreviewBuilderService).buildHostDocument('angular');
    expect(html).not.toMatch(/<script\b[^>]*\ssrc="[^"]*\/assets\/vendor\//);
    const importMap = /<script type="importmap">[\s\S]*?<\/script>/;
    expect(html).toMatch(importMap);
    host = new AngularHost();
    await host.open(html.replace(importMap, () => STAND_IN_IMPORT_MAP));
  }, 30_000);

  afterEach(() => host.close());

  it('takes the last build\'s app down with Angular\'s platform, and forgets its components, before the next starts', async () => {
    const first = await host.render(app('first'));
    const second = await host.render(app('second'));

    expect(first.lifecycle['state']).toBe('render-ready');
    expect(second.lifecycle['state']).toBe('render-ready');
    expect(host.of('rendered').map((message) => message['text'])).toEqual(['first', 'second']);
    const steps = host.messages
      .filter((message) => ['reset components', 'bootstrap', 'destroy platform', 'destroyed'].includes(message.type ?? ''))
      .map((message) => [message.type, message['name']].filter(Boolean).join(' '));
    expect(steps).toEqual([
      'reset components', 'bootstrap first',
      'destroy platform', 'destroyed first', 'reset components', 'bootstrap second',
    ]);
  });

  it('gives Angular the preview\'s ErrorHandler first, and zone change detection unless the app picks its own', async () => {
    await host.render(app('zone'));
    await host.render(app('zoneless', '', MAIN.replace(
      'bootstrapApplication(AppComponent)',
      "bootstrapApplication(AppComponent, { providers: [provideZonelessChangeDetection()] })",
    ).replace("import { bootstrapApplication }", "import { provideZonelessChangeDetection } from '@angular/core';\nimport { bootstrapApplication }")));

    expect(host.of('bootstrap').map((message) => message['providers'])).toEqual([
      ['error handler', 'zone.js'],
      ['error handler', 'zoneless'],
    ]);
  });

  it('lets a build that is still loading its modules give way to the next one, whose main.ts alone runs', async () => {
    // Sent one after the other, as a solution loaded file by file: the first build is still importing its modules when
    // the second arrives. Its modules load, but its main.ts must not run, start an app or report.
    const files = (word: string, label = '') => ({
      'src/main.ts': [
        "import { bootstrapApplication } from '@angular/platform-browser';",
        "import { AppComponent } from './app/app.component';",
        `parent.postMessage({ type: 'main ran', word: '${word}' }, '*');`,
        'bootstrapApplication(AppComponent).catch(console.error);',
      ].join('\n'),
      'src/app/app.component.ts': [
        "import { Component } from '@angular/core';",
        "import { label } from './label';",
        `parent.postMessage({ type: 'loaded', word: '${word}' }, '*');`,
        `@Component({ selector: 'app-root', name: label + '${word}' })`,
        'export class AppComponent {}',
      ].join('\n'),
      'src/app/label.ts': `${label}\nexport const label = 'build ';`,
    });
    const first = host.send(makeAngularRenderPayload(files('first', LOAD_UNTIL_THE_NEXT_BUILD)));
    await host.waitFor((message) => message.type === 'loading');
    const second = await host.render(files('second'));
    await host.waitFor((message) => message.type === 'loaded' && message['word'] === 'first');
    await sleep(200);

    expect(second.lifecycle['state']).toBe('render-ready');
    expect(host.of('main ran').map((message) => message['word'])).toEqual(['second']);
    expect(host.of('bootstrap').map((message) => message['name'])).toEqual(['build second']);
    expect(host.lifecycleOf(first)).toEqual([]);
    expect(host.lifecycleOf(second.token).map((report) => report.state)).toEqual(['render-ready']);
    expect(host.of('FA_PREVIEW_CONSOLE').filter((message) => message['level'] === 'error')).toEqual([]);
  });

  it('asks for a new host when the next build arrives while Angular is still starting the last one', async () => {
    const starting = host.send(makeAngularRenderPayload(app('starting', ', waits: true')));
    await host.waitFor((message) => message.type === 'bootstrap');

    const next = await host.render(app('next'));

    expect(next.lifecycle['state']).toBe('needs-reload');
    expect(next.lifecycle['error']).toContain('still starting');
    expect(host.lifecycleOf(starting)).toEqual([]);
    expect(host.of('destroy platform')).toEqual([]);
  });

  it('reports a failed bootstrap although main.ts catches it, then starts the next build', async () => {
    const failed = await host.render(app('broken', ", fails: 'the app failed to start'"));
    const fixed = await host.render(app('fixed'));

    expect(failed.lifecycle).toEqual(jasmine.objectContaining({ state: 'runtime-error', error: 'the app failed to start' }));
    expect(fixed.lifecycle['state']).toBe('render-ready');
  });

  it('reports what Angular hands its ErrorHandler for the build under way, and nothing the last build\'s app hands it', async () => {
    await host.render(app('earlier'));
    const current = await host.render(app('current'));

    host.post({ type: 'hand an error', message: 'handed over' });
    await host.waitFor((message) => message.type === 'FA_PREVIEW_LIFECYCLE' && message['state'] === 'runtime-error');
    await sleep(100);

    expect(host.lifecycleOf(current.token)).toEqual([
      { state: 'render-ready', error: '' },
      { state: 'runtime-error', error: 'handed over' },
    ]);
    const logged = host.of('FA_PREVIEW_CONSOLE').filter((message) => String(message['message']).includes('handed over'));
    expect(logged.length).toBe(1);
  });

  it('names the file a compile error is in, and starts the next build', async () => {
    const broken = await host.render({ ...app('broken'), 'src/app/app.component.ts': 'export class AppComponent {' });
    const fixed = await host.render(app('fixed'));

    expect(broken.lifecycle['state']).toBe('compile-error');
    expect(broken.lifecycle['error']).toContain('src/app/app.component.ts');
    expect(fixed.lifecycle['state']).toBe('render-ready');
    expect(host.of('bootstrap').map((message) => message['name'])).toEqual(['fixed']);
  });

  it('stops a loop that never ends, names its file and line, and starts the next build', async () => {
    const files = (condition: string) => ({
      ...app('digits'),
      'src/app/digits.ts': `export function digits(value: number) {\n  while (${condition}) value = Math.floor(value / 10);\n  return value;\n}`,
      'src/main.ts': MAIN.replace('bootstrapApplication(AppComponent)', 'digits(120);\nbootstrapApplication(AppComponent)')
        .replace("import { AppComponent }", "import { digits } from './app/digits';\nimport { AppComponent }"),
    });

    const endless = await host.render(files('value >= 0'));

    expect(endless.lifecycle['state']).toBe('runtime-error');
    expect(endless.lifecycle['error'])
      .toContain('Stopped a loop that ran for more than 1 second without ending (src/app/digits.ts:2)');
    expect((await host.render(files('value > 0'))).lifecycle['state']).toBe('render-ready');
  });

  it('starts nothing when the workspace has no app to start', async () => {
    const empty = await host.render({ 'src/app/app.component.ts': app('alone')['src/app/app.component.ts'] });

    expect(empty.lifecycle['state']).toBe('render-ready');
    expect(host.of('bootstrap')).toEqual([]);
  });
});
