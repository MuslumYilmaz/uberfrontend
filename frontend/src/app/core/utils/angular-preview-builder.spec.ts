import { makeAngularPreviewHtmlV1, makeAngularRenderPayload } from './angular-preview-builder';
import { ANGULAR_PREVIEW_LABEL, ANGULAR_PREVIEW_VERSION } from './angular-preview-version';

describe('makeAngularPreviewHtmlV1', () => {
  const files = (main: string) => ({
    'src/main.ts': main,
    'src/app/app.component.ts': "import { Component } from '@angular/core';\n@Component({ selector: 'app-root', template: '' })\nexport class AppComponent {}\n",
  });
  const starter = "import { bootstrapApplication } from '@angular/platform-browser';\nimport { AppComponent } from './app/app.component';\nbootstrapApplication(AppComponent).catch(console.error);\n";

  function importMap(html: string): Record<string, string> {
    const json = html.match(/<script type="importmap">([\s\S]*?)<\/script>/)?.[1] ?? '{}';
    return JSON.parse(json).imports;
  }

  it('runs this app’s Angular release, with every entry its bundles import', () => {
    const imports = importMap(makeAngularPreviewHtmlV1(files(starter), 'https://frontendatlas.com'));
    const angular = Object.entries(imports).filter(([name]) => name.startsWith('@angular/'));
    expect(angular.length).toBeGreaterThan(0);
    for (const [name, url] of angular) {
      expect(url).withContext(name).toContain(`@${ANGULAR_PREVIEW_VERSION}/fesm2022/`);
    }
    // Angular 21's core imports these by name; a missing entry fails the whole preview.
    expect(imports['@angular/core/primitives/di']).toContain('primitives-di.mjs');
    expect(imports['@angular/core/primitives/signals']).toContain('primitives-signals.mjs');
    expect(ANGULAR_PREVIEW_LABEL).toBe(`Angular ${ANGULAR_PREVIEW_VERSION.split('.')[0]} · zone.js`);
  });

  it('asks for zone change detection unless the app chooses its own', () => {
    expect(makeAngularRenderPayload(files(starter)).choosesChangeDetection).toBeFalse();

    const zoneless = makeAngularRenderPayload(files(
      "import { provideZonelessChangeDetection } from '@angular/core';\n" + starter.replace(
        'bootstrapApplication(AppComponent)',
        'bootstrapApplication(AppComponent, { providers: [provideZonelessChangeDetection()] })',
      ),
    ));
    expect(zoneless.choosesChangeDetection).toBeTrue();
  });

  it('sends the files by path, without a leading slash, and starts nothing without src/main.ts', () => {
    expect(makeAngularRenderPayload({ '/src/main.ts': starter, 'src/app/app.component.ts': { code: 'class A {}' } })).toEqual({
      files: { 'src/main.ts': starter, 'src/app/app.component.ts': 'class A {}' },
      choosesChangeDetection: false,
      missingEntry: false,
    });
    expect(makeAngularRenderPayload({ 'src/app/app.component.ts': 'class A {}' }).missingEntry).toBeTrue();
    expect(makeAngularPreviewHtmlV1({ 'src/app/app.component.ts': 'class A {}' }, 'https://frontendatlas.com'))
      .toContain('No Angular entry files found');
  });

  it('writes the files into its script, so that no file can end the script early or run on past it', () => {
    const html = makeAngularPreviewHtmlV1(
      { ...files(starter), 'src/app/app.component.html': '<!-- <script> --></script><p>after</p>' },
      'https://frontendatlas.com',
    );
    const doc = new DOMParser().parseFromString(html, 'text/html');

    // The import map, TypeScript, and the runtime that carries the files.
    expect(doc.scripts.length).toBe(3);
    expect(doc.scripts[2].textContent).toContain('start(JSON.parse(');
    expect(doc.querySelector('p')).toBeNull();
    expect(doc.querySelector('app-root')).not.toBeNull();
  });
});
