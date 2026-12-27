/**
 * Angular preview. Each TypeScript file the app imports is compiled in the preview frame by TypeScript's
 * transpileModule, with its templateUrl and styleUrl(s) written in first, and becomes an ES module behind a blob URL;
 * relative imports are linked to those URLs, and '@angular/*', rxjs, tslib and zone.js come from the import map.
 * Components compile just in time. src/main.ts runs as written, except that its bootstrapApplication call goes through
 * the preview, which keeps the bootstrap promise, asks for zone change detection unless the app picks its own, and
 * reports the errors Angular hands its ErrorHandler.
 */
import { faSignalJitTransformer } from './angular-signal-jit-transform';
import { ANGULAR_PREVIEW_VERSION } from './angular-preview-version';
import { VENDOR_PATHS, scriptSafeStringLiteral, vendorScriptTag } from './vendor-inline';
import { PREVIEW_CSP, makePreviewHostHtml } from './preview-host-kernel';
import { PREVIEW_LOOP_GUARD, faTsLoopGuard } from './preview-loop-guard';
import { previewScopeScript } from './preview-scope';

const ZONE_JS_VERSION = '0.16.3';
const TSLIB_VERSION = '2.8.1';

const APP_PATH = 'src/app/app.component.ts';
const MAIN_PATH = 'src/main.ts';

const ng = (pkg: string, file: string) =>
  `https://cdn.jsdelivr.net/npm/@angular/${pkg}@${ANGULAR_PREVIEW_VERSION}/fesm2022/${file}`;
const IMPORT_MAP = {
  imports: {
    '@angular/core': ng('core', 'core.mjs'),
    '@angular/core/rxjs-interop': ng('core', 'rxjs-interop.mjs'),
    '@angular/core/primitives/di': ng('core', 'primitives-di.mjs'),
    '@angular/core/primitives/signals': ng('core', 'primitives-signals.mjs'),
    '@angular/core/primitives/event-dispatch': ng('core', 'primitives-event-dispatch.mjs'),
    '@angular/common': ng('common', 'common.mjs'),
    '@angular/common/http': ng('common', 'http.mjs'),
    '@angular/forms': ng('forms', 'forms.mjs'),
    '@angular/platform-browser': ng('platform-browser', 'platform-browser.mjs'),
    '@angular/platform-browser-dynamic': ng('platform-browser-dynamic', 'platform-browser-dynamic.mjs'),
    '@angular/compiler': ng('compiler', 'compiler.mjs'),
    '@angular/router': ng('router', 'router.mjs'),
    'tslib': `https://cdn.jsdelivr.net/npm/tslib@${TSLIB_VERSION}/tslib.es6.mjs`,
    'rxjs': 'https://cdn.jsdelivr.net/npm/rxjs@7.8.2/+esm',
    'rxjs/operators': 'https://cdn.jsdelivr.net/npm/rxjs@7.8.2/+esm',
    'zone.js': `https://cdn.jsdelivr.net/npm/zone.js@${ZONE_JS_VERSION}/fesm2015/zone.js`
  }
};

const ANGULAR_STYLE = String.raw`<style>
    html,body,app-root{height:100%}
    body{margin:0;background:#0c0f16;color:#e5e7eb;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial}
    app-root{display:block;min-height:100%}
    #_fa_overlay{position:fixed;inset:0;background:#1a1a1a;color:#ffd6d6;padding:16px;display:none;overflow:auto;z-index:999999;border-top:4px solid #ff5555}
    #_fa_overlay h1{margin:0 0 8px 0;font-size:16px;color:#fff}
    #_fa_overlay pre{white-space:pre-wrap;margin:0}
    #_fa_overlay .meta{opacity:.8;margin:6px 0 0}
  </style>`;
const ANGULAR_BODY = String.raw`<app-root></app-root>

  <div id="_fa_overlay"><h1>Something went wrong</h1><pre id="_fa_overlay_msg"></pre><div id="_fa_overlay_meta" class="meta"></div></div>`;

/** What one build of `files` gives the Angular preview. */
export interface AngularRenderPayload {
  /** The workspace files by path, without a leading slash. */
  files: Record<string, string>;
  /**
   * Angular 21 starts zoneless unless the app asks for zone change detection. The tasks are written for zone.js, so the
   * preview asks for it, except in an app that chooses its own change detection.
   */
  choosesChangeDetection: boolean;
  /** There is no src/main.ts or src/app/app.component.ts to start. */
  missingEntry: boolean;
}

/** The text of `path`, from files whose paths may start with "/" and whose values may be { code }. */
function fileText(files: Record<string, any>, path: string): string {
  for (const value of [files[path], files['/' + path]]) {
    if (typeof value === 'string') return value;
    if (value && typeof value.code === 'string') return value.code;
  }
  return '';
}

export function makeAngularRenderPayload(files: Record<string, any>): AngularRenderPayload {
  const normalized: Record<string, string> = {};
  for (const [path, value] of Object.entries(files)) {
    normalized[path.replace(/^\/+/, '')] = typeof value === 'string' ? value : (value && value.code) || '';
  }
  return {
    files: normalized,
    choosesChangeDetection: Object.keys(files).some((path) =>
      /provide(?:Experimental)?Zone(?:less)?ChangeDetection/.test(fileText(files, path.replace(/^\//, '')))),
    missingEntry: !fileText(files, APP_PATH).trim() || !fileText(files, MAIN_PATH).trim(),
  };
}

function angularAssetUrl(assetBase?: string): (path: string) => string {
  const base =
    assetBase ||
    (typeof window !== 'undefined' && window.location && window.location.origin
      ? window.location.origin
      : '');
  return (path: string) => (base ? new URL(path, base).toString() : path);
}

const esc = (s: string) => String(s || '').replace(/<\/script>/g, '<\\/script>');

const TS = `
var faSignalJitTransformer = (${faSignalJitTransformer.toString()});
var guardLoops = (${faTsLoopGuard.toString()});
function compileTS(src, filename){
  const clean = String(src||'')
    .replace(/\\r\\n?/g, '\\n')
    .replace(/\\uFEFF/g, '')
    .replace(/\\u00A0/g, ' ')
    .replace(/[\\u200B\\u200C\\u200D\\u2060]/g, '')
    .replace(/[\\u200E\\u200F\\u061C]/g, '')
    .replace(/\\u2028|\\u2029/g, '\\n')
    .replace(/[\\u2018\\u2019]/g, "'")
    .replace(/[\\u201C\\u201D]/g, '"');

  let js='';
  try{
    const out = ts.transpileModule(clean, {
      compilerOptions:{
        target: ts.ScriptTarget.ES2022,
        module: ts.ModuleKind.ESNext,
        experimentalDecorators: true,
        emitDecoratorMetadata: false,
        useDefineForClassFields: false,
        newLine: ts.NewLineKind.LineFeed,
        importsNotUsedAsValues: ts.ImportsNotUsedAsValues.Remove
      },
      fileName: filename,
      reportDiagnostics:true,
      // input(), model(), output() and signal queries get the decorators the JIT compiler reads.
      transformers: { before: [faSignalJitTransformer(ts), guardLoops(ts, filename)] }
    });
    const diagnostics = (out && out.diagnostics) || [];
    if (diagnostics.length) {
      // Report syntax errors here, with the file and position, instead of letting
      // the broken JS fail later inside import() as an anonymous runtime error.
      const diagnostic = diagnostics[0];
      const text = ts.flattenDiagnosticMessageText(diagnostic.messageText, '\\n');
      let where = '';
      try {
        if (diagnostic.file && typeof diagnostic.start === 'number') {
          const pos = diagnostic.file.getLineAndCharacterOfPosition(diagnostic.start);
          where = ' (' + (pos.line + 1) + ':' + (pos.character + 1) + ')';
        }
      } catch (_e) {}
      throw new SyntaxError(filename + where + ': ' + text);
    }
    js = (out && out.outputText) || '';
  }catch(e){ throw e; }

  return String(js||'')
    .replace(/\\uFEFF/g,'')
    .replace(/\\u2028|\\u2029/g,'\\n')
    .replace(/[\\u200B\\u200C\\u200D\\u2060]/g,'');
}
`;

/**
 * The Angular preview's runtime: the network stub, the loop guard, the form bridge, the error overlay, the TypeScript
 * compiler, and start(), which compiles one build's files into ES modules, imports src/main.ts and waits for the app to paint. A
 * one-shot document ('document': every check, and the reload mode) also counts its timers here, loads zone.js and
 * Angular, and starts the build it carries; a persistent host ('host') loads them once and registers an adapter that
 * starts each build the workspace sends (preview-host-kernel.ts).
 */
function angularRuntimeScript(mode: 'document' | 'host', payload?: AngularRenderPayload): string {
  const host = mode === 'host';
  const begin = host
    ? String.raw`  boot().then(function(){
    window.__FA_PREVIEW_HOST.register({
      render: function(payload, context){
        currentNotify = context.notify;
        payload = payload || {};
        return start(payload.files || {}, payload.choosesChangeDetection, payload.missingEntry, context.notify, context.isCurrent);
      }
    });
  }, function(e){
    const message = 'The preview could not load Angular: ' + String((e && e.message) || e);
    window.__FA_PREVIEW_HOST.register({
      render: function(_payload, context){ context.notify('boot-error', message); }
    });
  });`
    : String.raw`  hideOverlay();
  boot().then(function(){
    return start(JSON.parse(${scriptSafeStringLiteral(JSON.stringify(payload?.files ?? {}))}), ${JSON.stringify(!!payload?.choosesChangeDetection)}, false, notifyReady, function(){ return true; });
  }, function(e){
    // Also in the workspace's Console.
    try { console.error(e); } catch (_e) {}
    showOverlay((e && e.message) || e, 'bootstrap', 'error');
  });`;

  const prepare = host
    ? String.raw`// Each build defines its components afresh: forget the last build's, or Angular's development mode warns that
      // their ids collide (NG0912).
      try { angularCore['\u0275resetCompiledComponents'](); } catch (_e) {}`
    : '';
  const unmountBeforeImport = host
    ? String.raw`// Taken down before the next render: Angular's platform goes, with every app on it. An app that is still
      // starting cannot be stopped half way, so the next render asks for a new host instead.
      window.__FA_UNMOUNT_PREVIEW = function(){
        if (build.starting) throw new Error('Angular was still starting the last build.');
        try { angularCore.destroyPlatform(); } catch (_e) {}
      };`
    : '';
  const unmountAfterBootstrap = host
    ? ''
    : String.raw`window.__FA_UNMOUNT_PREVIEW = function(){
        try { if (appRef && typeof appRef.destroy === 'function') appRef.destroy(); } catch (_e) {}
      };`;

  return String.raw`
(function(){
  // Strip common network APIs inside the sandboxed preview (keep navigator for libs)
  ['fetch','XMLHttpRequest','WebSocket','EventSource'].forEach(function(k){ try { (self)[k] = undefined; } catch (e) {} });
  ${PREVIEW_LOOP_GUARD}
  // Prevent native form submission inside sandboxed iframes (no allow-forms),
  // while still allowing frameworks to handle submit events.
  (function(){
    function isSubmitter(el){
      if (!el || !el.tagName) return false;
      const tag = el.tagName.toLowerCase();
      if (tag === 'button') {
        const t = (el.getAttribute('type') || '').toLowerCase();
        return !t || t === 'submit';
      }
      if (tag === 'input') {
        const t = (el.getAttribute('type') || '').toLowerCase();
        return t === 'submit' || t === 'image';
      }
      return false;
    }

    function dispatchSyntheticSubmit(form, submitter){
      if (!form) return;
      try{
        let ev;
        if (typeof SubmitEvent === 'function') {
          ev = new SubmitEvent('submit', { bubbles: true, cancelable: true, submitter: submitter || undefined });
        } else if (typeof Event === 'function') {
          ev = new Event('submit', { bubbles: true, cancelable: true });
        } else {
          ev = document.createEvent('Event');
          ev.initEvent('submit', true, true);
        }
        form.dispatchEvent(ev);
      }catch(_e){}
    }

    function findForm(el){
      try{
        // button/input have a .form property that resolves associated form even when outside.
        if (el && el.form) return el.form;
      }catch(_e){}
      try{
        if (el && el.closest) return el.closest('form');
      }catch(_e){}
      return null;
    }

    document.addEventListener('click', function(e){
      const target = e && e.target;
      const el = (target && target.closest) ? target.closest('button, input') : target;
      if (!isSubmitter(el)) return;
      const form = findForm(el);
      if (!form) return;
      // Cancel the browser's default submit action (which is blocked by sandbox and logs a warning).
      try{ e.preventDefault(); }catch(_e){}
      // Re-emit a synthetic submit event so framework handlers (ngSubmit/onSubmit) still run.
      dispatchSyntheticSubmit(form, el);
    }, true);

    document.addEventListener('keydown', function(e){
      if (!e || e.key !== 'Enter') return;
      const target = e.target;
      if (!(target instanceof Element)) return;
      // Don't hijack Enter in textareas/contenteditable
      const tag = target.tagName ? target.tagName.toLowerCase() : '';
      if (tag === 'textarea') return;
      if ((target).isContentEditable) return;
      const form = target.closest ? target.closest('form') : null;
      if (!form) return;
      try{ e.preventDefault(); }catch(_e){}
      const submitter = form.querySelector('button[type="submit"], button:not([type]), input[type="submit"], input[type="image"]');
      dispatchSyntheticSubmit(form, submitter);
    }, true);
  })();

  ${host ? '' : previewScopeScript({ resolveListenersPerCall: true })}

  // Looked up on every use: a persistent host puts a fresh body in place before each render.
  function overlayParts(){
    return {
      overlay: document.getElementById('_fa_overlay'),
      msg: document.getElementById('_fa_overlay_msg'),
      meta: document.getElementById('_fa_overlay_meta')
    };
  }
  function lifecycleDetail(msg){
    try { return String(msg || '').split(/\r?\n/, 1)[0].slice(0, 500); } catch (_e) { return ''; }
  }
  function notifyGlobal(reason, detail){
    try {
      if (typeof window.__FA_NOTIFY_PREVIEW_READY === 'function') {
        window.__FA_NOTIFY_PREVIEW_READY(reason || 'render', detail || '');
        return;
      }
    } catch (_e) {}
    try {
      if (window.parent) {
        window.parent.postMessage({ type: 'FA_PREVIEW_READY', reason: String(reason || 'render'), detail: String(detail || '') }, '*');
      }
    } catch (_e) {}
  }
  // A one-shot document reports through the page's bridge; a persistent host points this at the render under way.
  let currentNotify = notifyGlobal;
  function notifyReady(reason, detail){
    currentNotify(reason, detail);
  }
  function waitForHostPaint(selector, timeoutMs){
    return new Promise(function(resolve){
      const deadline = Date.now() + timeoutMs;
      const tick = function(){
        try {
          const root = document.querySelector(selector);
          const painted = !!(root && root.childNodes && root.childNodes.length > 0);
          if (painted || Date.now() >= deadline) {
            resolve(undefined);
            return;
          }
        } catch (_e) {
          resolve(undefined);
          return;
        }
        requestAnimationFrame(tick);
      };
      tick();
    });
  }
  // notify: the report of the build that failed; by default the render under way.
  function showOverlay(msg, meta, reason, notify){
    try {
      const parts = overlayParts();
      parts.msg.textContent = String(msg || 'Unknown error');
      parts.meta.textContent = meta || '';
      parts.overlay.style.display = 'block';
    } catch (_e) {}
    (notify || notifyReady)(reason || 'error', lifecycleDetail(msg));
  }
  function hideOverlay(){
    try {
      const parts = overlayParts();
      parts.overlay.style.display = 'none';
      parts.msg.textContent = '';
      parts.meta.textContent = '';
    } catch (_e) {}
  }
  function reportRuntimeError(error, notify){
    const message = String(error && error.message ? error.message : error || 'Error');
    const stack = error && error.stack ? '\n\n' + error.stack : '';
    showOverlay(message + stack, 'runtime', 'runtime-error', notify);
  }

  window.addEventListener('error', function(e){
    const basic = String(e && (e.message || e.error) || 'Error');
    const where = (e && e.filename) ? (e.filename + (e.lineno ? ':' + e.lineno + (e.colno ? ':' + e.colno : '') : '')) : '';
    const stack = e && e.error && e.error.stack ? '\n\n' + e.error.stack : '';
    showOverlay(basic + stack, where, (e && e.error && e.error.name === 'SyntaxError') ? 'compile-error' : 'error');
  });
  window.addEventListener('unhandledrejection', function(e){
    const r = e && (e.reason || e.message) || 'Unhandled promise rejection';
    const stack = r && r.stack ? '\n\n' + r.stack : '';
    showOverlay(String(r) + stack, '');
  });

  // ---------- TypeScript ----------
${TS}
  // ---------- Path helpers ----------
  function norm(p){ return String(p||'').replace(/^\/+/,'').replace(/\\+/g,'/'); }
  function join(a,b){
    a = norm(a); b = String(b||'');
    if (b.startsWith('/')) return norm(b);
    var base = a.split('/').slice(0,-1).join('/');
    var parts = (base ? base + '/' + b : b).split('/');
    var out = [];
    for (var i=0;i<parts.length;i++){
      var part = parts[i];
      if (!part || part === '.') continue;
      if (part === '..') out.pop(); else out.push(part);
    }
    return out.join('/');
  }
  function normalizeFiles(raw){
    var files = {};
    for (var k in raw) {
      if (!Object.prototype.hasOwnProperty.call(raw, k)) continue;
      var v = raw[k];
      files[String(k).replace(/^\/+/,'')] = (typeof v === 'string') ? v : (v && v.code) || '';
    }
    return files;
  }
  function readFile(build, path){
    path = norm(path);
    if (build.files[path] != null) return build.files[path];
    if (build.files['src/' + path] != null) return build.files['src/' + path];
    if (build.files['src/app/' + path] != null) return build.files['src/app/' + path];
    return '';
  }

  // ---------- Inline external resources in components ----------
  function inlineTemplateAndStyles(build, src, fromPath){
    // templateUrl -> inline template
    src = src.replace(/templateUrl\s*:\s*(['"])(.+?)\1/g, function(_m, _q, url){
      var resolved = url.startsWith('.') || !/^\//.test(url) ? join(fromPath, url) : norm(url);
      var html = readFile(build, resolved);
      return 'template: ' + JSON.stringify(String(html||''));
    });
    // styleUrls -> inline styles
    src = src.replace(/styleUrls\s*:\s*\[([\s\S]*?)\]/g, function(_m, inner){
      var urls = [];
      var re = /['"](.+?)['"]/g, mm;
      while ((mm = re.exec(inner))) urls.push(mm[1]);
      return inlineStyles(build, urls, fromPath);
    });
    // styleUrl (one file, Angular 17+) -> inline styles
    src = src.replace(/styleUrl\s*:\s*(['"])(.+?)\1/g, function(_m, _q, url){
      return inlineStyles(build, [url], fromPath);
    });
    return src;
  }
  function inlineStyles(build, urls, fromPath){
    var cssArr = urls.map(function(u){
      var resolved = u.startsWith('.') || !/^\//.test(u) ? join(fromPath, u) : norm(u);
      return JSON.stringify(String(readFile(build, resolved) || ''));
    });
    return 'styles: [' + cssArr.join(',') + ']';
  }

  // ---------- Module emitter (TS->JS + import rewrites) ----------
  function blobURLFor(code, path){
    var blob = new Blob([code + '\n//# sourceURL=' + path], { type: 'text/javascript' });
    return URL.createObjectURL(blob);
  }

  function resolveImport(build, fromPath, spec){
    if (!spec.startsWith('.')) return null; // bare imports handled by import map
    var base = join(fromPath, spec);
    var cands = [base, base + '.ts', base + '.tsx', base + '.js', base + '/index.ts', base + '/index.tsx'];
    for (var i=0;i<cands.length;i++){ var c=cands[i]; if (build.files[c] != null) return c; }
    return base;
  }

  function emitModule(build, path){
    path = norm(path);
    if (build.urls.has(path)) return build.urls.get(path);
    if (build.seen.has(path)) return build.urls.get(path) || '';
    build.seen.add(path);

    var src = String(build.files[path] || '');
    if (!src) throw new Error('File not found: ' + path);

    if (path === 'src/main.ts') {
      // The starter's .catch(console.error) would turn a failed bootstrap into a quiet success: the preview keeps the
      // bootstrap promise itself and reports the failure.
      src = src.replace(/bootstrapApplication\s*\(/, 'globalThis.__FA_bootstrap(' + build.id + ', bootstrapApplication, ');
    }

    // Inline external resources BEFORE compiling
    src = inlineTemplateAndStyles(build, src, path);

    var js = compileTS(src, path);

    // rewrite only RELATIVE imports to blob URLs
    js = js.replace(/from\s+(['"])(\.\.?[^'"]*)\1/g, function(m, q, spec){
      var child = resolveImport(build, path, spec);
      var childUrl = emitModule(build, child);
      return 'from ' + q + childUrl + q;
    });
    // A build that a newer one replaced while its modules loaded stops here, before its main.ts runs.
    if (path === 'src/main.ts') js = 'globalThis.__FA_assertCurrentBuild(' + build.id + ');' + js;

    var url = blobURLFor(js, path);
    build.urls.set(path, url);
    return url;
  }

  // ---------- Angular, and the build under way ----------
  let angularCore = null;
  let buildCount = 0;
  let current = null;

  // zone.js first, then the JIT compiler, then Angular: once for a document, and for a host and every render it takes.
  async function boot(){
    await import('zone.js');
    await import('@angular/compiler');
    angularCore = await import('@angular/core');
    if (typeof window.__FA_PREPARE_ANGULAR_HTTP_CHECK === 'function') {
      const [{ HttpClient }, { Observable }] = await Promise.all([
        import('@angular/common/http'),
        import('rxjs'),
      ]);
      window.__FA_PREPARE_ANGULAR_HTTP_CHECK(HttpClient, Observable);
    }
  }

  globalThis.__FA_assertCurrentBuild = function(id){
    if (!current || current.id !== id || !current.isCurrent()) throw new Error('A newer build of the preview took over.');
  };

  globalThis.__FA_bootstrap = function(id, bootstrap, component, options){
    const build = current;
    // A newer build took over: this one never starts.
    if (!build || build.id !== id || !build.isCurrent()) return new Promise(function(){});
    const rest = Array.prototype.slice.call(arguments, 4);
    let config = options || {};
    if (!build.choosesChangeDetection) {
      config = Object.assign({}, config, { providers: [angularCore.provideZoneChangeDetection()].concat(config.providers || []) });
    }
    // Angular sends handler and change-detection errors here, not to window. First, so the app's own handler wins.
    config = Object.assign({}, config, { providers: [{ provide: angularCore.ErrorHandler, useValue: {
      handleError: function(error){
        if (!build.isCurrent()) return;
        try { console.error('ERROR', error); } catch (_e) {}
        reportRuntimeError(error, build.notify);
      }
    } }].concat(config.providers || []) });
    build.starting = true;
    const promise = bootstrap.apply(null, [component, config].concat(rest));
    build.bootstrap = promise;
    const settled = function(){ build.starting = false; };
    if (promise && typeof promise.then === 'function') promise.then(settled, settled);
    else settled();
    return promise;
  };

  // files: the build's workspace files; choosesChangeDetection: the app picks zone or zoneless change detection itself;
  // missingEntry: there is no app to start; notify: the render's report; isCurrent: whether a newer build has not
  // taken over.
  async function start(files, choosesChangeDetection, missingEntry, notify, isCurrent){
    const build = {
      id: ++buildCount, files: normalizeFiles(files), choosesChangeDetection: !!choosesChangeDetection, notify: notify,
      isCurrent: isCurrent, urls: new Map(), seen: new Set(), bootstrap: undefined, starting: false
    };
    current = build;
    self.FA_FILES = build.files;
    self.FA_emit = function(path){ return emitModule(build, path); };
    // This build's module URLs, let go once its import has settled: by then every module is loaded. A newer build that
    // starts meanwhile leaves them alone, since this one may still be fetching them.
    const release = function(){ build.urls.forEach(function(url){ try { URL.revokeObjectURL(url); } catch (_e) {} }); };
    hideOverlay();
    if (missingEntry) {
      const root = document.querySelector('app-root');
      if (root) root.textContent = 'No Angular entry files found';
      notify('render');
      return;
    }
    try {
      ${prepare}
      const mainURL = emitModule(build, 'src/main.ts');
      ${unmountBeforeImport}
      try {
        await import(mainURL);
      } finally {
        release();
      }
      // A newer build started while this one loaded: that one owns the page and reports for it.
      if (!isCurrent()) return;
      const appRef = await build.bootstrap;
      if (!isCurrent()) return;
      ${unmountAfterBootstrap}
      await waitForHostPaint('app-root', 10000);
      notify('render');
    } catch (e) {
      release();
      if (!isCurrent()) return;
      const isSyntax = !!(e && e.name === 'SyntaxError');
      // Also in the workspace's Console, where a template error can be read in full.
      try { console.error(e); } catch (_e) {}
      showOverlay((e && e.message) || e, isSyntax ? 'compile' : 'bootstrap', isSyntax ? 'compile-error' : 'error', notify);
    }
  }

${begin}
})();
`;
}

export function makeAngularPreviewHtmlV1(files: Record<string, any>, assetBase?: string): string {
  const payload = makeAngularRenderPayload(files);
  if (payload.missingEntry) {
    return (
      fileText(files, 'index.html') ||
      fileText(files, 'public/index.html') ||
      '<!doctype html><html><body style="font-family:system-ui;padding:16px">No Angular entry files found</body></html>'
    );
  }

  return String.raw`<!doctype html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">
  <title>Angular Preview</title>
  ${ANGULAR_STYLE}

  <script type="importmap">${JSON.stringify(IMPORT_MAP)}</script>
  ${vendorScriptTag(VENDOR_PATHS.typescript, angularAssetUrl(assetBase)(VENDOR_PATHS.typescript))}
</head>
<body>
  ${ANGULAR_BODY}

  <script>${esc(angularRuntimeScript('document', payload))}</script>
</body>
</html>`;
}

/**
 * The persistent Angular host: TypeScript, zone.js, the JIT compiler and Angular load once, and each build arrives as
 * an AngularRenderPayload. Before the next build, Angular's platform is destroyed with the app on it.
 */
export function makeAngularHostHtml(assetBase?: string): string {
  return makePreviewHostHtml({
    title: 'Angular Preview',
    head: String.raw`${ANGULAR_STYLE}
  <script type="importmap">${JSON.stringify(IMPORT_MAP)}</script>
  ${vendorScriptTag(VENDOR_PATHS.typescript, angularAssetUrl(assetBase)(VENDOR_PATHS.typescript))}`,
    body: ANGULAR_BODY,
    scripts: `<script>${esc(angularRuntimeScript('host'))}</script>`,
  });
}
