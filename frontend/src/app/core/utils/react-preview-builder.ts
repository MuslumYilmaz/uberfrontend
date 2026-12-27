/** Turn a module-style React file into plain script that runs with UMD globals */
// core/utils/react-preview-builder.ts
import { VENDOR_PATHS, vendorScriptTag } from './vendor-inline';
import { PREVIEW_CSP, makePreviewHostHtml } from './preview-host-kernel';
import { PREVIEW_LOOP_GUARD, faBabelLoopGuard } from './preview-loop-guard';
import { previewScopeScript } from './preview-scope';

// The workspace writes the vendor scripts into the document (vendor-inline.ts). When it cannot, they load from their src
// with crossorigin, so their errors keep a message in the opaque preview. The query gives them a new cache key: a
// response cached without the CORS header would block the script.
export const VENDOR_CORS_QUERY = 'cors=1';

// These reach the compiled code as function parameters, so declaring them again would be an error.
const REACT_PREVIEW_PARAMETERS = new Set([
  'React',
  'ReactDOM',
  'useState',
  'useEffect',
  'useMemo',
  'useRef',
  'useReducer',
  'useContext',
  'createContext',
  'useCallback',
]);

/**
 * An import from react becomes a read from the UMD global, so every export keeps working. Files of one workspace share
 * a script, so a name another file already read is not declared again.
 */
function reactImportBindings(clause: string, moduleName: string, bound: Set<string>): string {
  if (/^type\s/.test(clause)) return '';
  const source = moduleName === 'react' ? 'React' : 'ReactDOM';
  const statements: string[] = [];
  const isNew = (name: string) => !REACT_PREVIEW_PARAMETERS.has(name) && !bound.has(name) && !!bound.add(name);

  const namespaceName = clause.match(/\*\s+as\s+([\w$]+)/)?.[1];
  const defaultName = clause.match(/^([\w$]+)\s*(?:,|$)/)?.[1];
  for (const name of [namespaceName, defaultName]) {
    if (name && isNew(name)) statements.push(`const ${name} = ${source};`);
  }

  const named = (clause.match(/\{([\s\S]*)\}/)?.[1] ?? '')
    .split(',')
    .map((part) => part.trim())
    .filter((part) => part && !/^type\s/.test(part))
    .map((part) => part.split(/\s+as\s+/))
    .filter(([imported, local]) => isNew(local ?? imported))
    .map(([imported, local]) => (local ? `${imported}: ${local}` : imported));
  if (named.length) statements.push(`const { ${named.join(', ')} } = ${source};`);

  return statements.join('\n');
}

/**
 * What replaces an import keeps the line breaks the import took (the patterns below also swallow blank lines around
 * it), so a compile error's line number still points at the line in the editor.
 */
function keepLineBreaks(match: string, replacement = ''): string {
  return replacement.replace(/\n/g, ' ') + '\n'.repeat(match.split('\n').length - 1);
}

/** Exported for its spec. */
export function rewriteReactModuleToUMD(src: string): string {
  let s = src;
  const bound = new Set<string>();

  // 1) React / ReactDOM importlarını UMD global'lerinden okuyan satırlara çevir
  s = s.replace(
    /^\s*import\s+([\w$*\s,{}]+?)\s+from\s+['"](react(?:-dom(?:\/client)?)?)['"];?[ \t]*$/mg,
    (match, clause: string, moduleName: string) => keepLineBreaks(match, reactImportBindings(clause.trim(), moduleName, bound))
  );

  // Kalanları (örneğin içinde yorum olan importları) sil
  s = s.replace(
    /^\s*import\s+[^;]*from\s+['"]react(?:-dom(?:\/client)?)?['"];?\s*$/mg,
    (match) => keepLineBreaks(match)
  );

  // 2) CSS importlarını sil
  s = s.replace(
    /^\s*import\s+['"][^'"]+\.css['"];?\s*$/mg,
    (match) => keepLineBreaks(match)
  );

  // 3) Relatif importları (./theme, ../foo vs) sil
  s = s.replace(
    /^\s*import\s+[^;]*from\s+['"]\.{1,2}\/[^'"]+['"];?\s*$/mg,
    (match) => keepLineBreaks(match)
  );

  // 4) TS tip exportlarını normal deklarasyona çevir
  //    export type Theme = ...   ->  type Theme = ...
  //    export interface Foo {...} -> interface Foo {...}
  //    export enum Bar {...}      -> enum Bar {...}
  s = s.replace(
    /^[ \t]*export[ \t]+(type|interface|enum)[ \t]+/mg,
    '$1 '
  );

  // 5) default export'ları App'e çevir
  s = s.replace(
    /\bexport\s+default\s+function\s+([A-Za-z0-9_]+)?/m,
    'function App'
  );
  s = s.replace(
    /\bexport\s+default\s+class\s+([A-Za-z0-9_]+)?/m,
    'class App'
  );
  // App may already be declared, as in: function App() {} export default App;
  s = s.replace(
    /\bexport\s+default\s+/m,
    'const __faDefaultExport = '
  );

  // 6) Kalan named export keyword'lerini kaldır
  //    export const x = ...  -> const x = ...
  s = s.replace(
    /^[ \t]*export[ \t]+(?=(const|let|var|(?:async[ \t]+)?function|class)\b)/mg,
    ''
  );

  // Only the end: trimming the start would move every line up.
  return s.replace(/\s+$/, '');
}


const REACT_APP_FILES = ['src/App.tsx', 'src/App.jsx', 'src/App.ts', 'src/App.js'];
const REACT_MODULE_EXTENSIONS = ['.tsx', '.ts', '.jsx', '.js'];

function resolveRelativeModule(files: Record<string, string>, fromPath: string, spec: string): string | null {
  const parts = fromPath.split('/').slice(0, -1);
  for (const part of spec.split('/')) {
    if (part === '..') parts.pop();
    else if (part && part !== '.') parts.push(part);
  }
  const base = parts.join('/');
  const candidates = [
    base,
    ...REACT_MODULE_EXTENSIONS.map((extension) => base + extension),
    ...REACT_MODULE_EXTENSIONS.map((extension) => `${base}/index${extension}`),
  ];
  return candidates.find((path) => /\.[jt]sx?$/.test(path) && files[path] != null) ?? null;
}

/**
 * Exported for its spec. The files the entry imports by relative path, directly or not, each before the files that
 * import it, the order in which ES modules run; the entry comes last.
 */
export function relativeModuleOrder(files: Record<string, string>, entry: string): string[] {
  const order: string[] = [];
  const visit = (path: string, chain: Set<string>) => {
    if (order.includes(path) || chain.has(path)) return;
    chain.add(path);
    for (const [, spec] of (files[path] ?? '').matchAll(/(?:\bfrom|\bimport)\s*['"](\.{1,2}\/[^'"]+)['"]/g)) {
      const target = resolveRelativeModule(files, path, spec);
      if (target) visit(target, chain);
    }
    chain.delete(path);
    order.push(path);
  };
  visit(entry, new Set());
  return order;
}

const NAMED_DEFAULT_DECLARATION = /\bexport\s+default\s+((?:async\s+)?(?:function\*?|class)\s+([\w$]+))/;
const DEFAULT_IDENTIFIER = /^[ \t]*export\s+default\s+([\w$]+)[ \t]*;?[ \t]*$/m;

/**
 * The name a file's default export has in the shared script: the declared function or class, or the variable that
 * `export default name;` names, since declaring it again under the same name would be an error.
 */
function defaultExportName(source: string, index: number): string {
  return source.match(NAMED_DEFAULT_DECLARATION)?.[2] ?? source.match(DEFAULT_IDENTIFIER)?.[1] ?? `__faModuleDefault${index}`;
}

/** The values a file exports, as `exported: local` pairs for a namespace import. */
function exportedBindings(source: string, index: number): string[] {
  const pairs = new Map<string, string>();
  for (const [, name] of source.matchAll(/\bexport\s+(?:async\s+)?(?:function\*?|class|const|let|var|enum)\s+([\w$]+)/g)) {
    pairs.set(name, name);
  }
  for (const [, list] of source.matchAll(/\bexport\s*\{([^}]*)\}(?!\s*from)/g)) {
    for (const part of list.split(',')) {
      const [local, exported] = part.trim().split(/\s+as\s+/);
      if (local && !/^type\s/.test(local)) pairs.set(exported ?? local, local);
    }
  }
  if (/\bexport\s+default\b/.test(source)) pairs.set('default', defaultExportName(source, index));
  return [...pairs].map(([exported, local]) => (exported === local ? local : `${exported}: ${local}`));
}

/**
 * The workspace's files share one script, so a relative import has nothing to load: the file it names runs earlier.
 * Its default, renamed and namespace bindings become declarations, and the line breaks stay, so errors keep their
 * lines. A file other than the entry loses its export keywords, and its default export gets a name of its own.
 */
function shareModuleScope(files: Record<string, string>, path: string, order: string[]): string {
  let source = (files[path] ?? '').replace(
    /^[ \t]*import\s+([^;'"]*?)\s+from\s+['"](\.{1,2}\/[^'"]+)['"];?[ \t]*$/mg,
    (match, rawClause: string, spec: string) => {
      const clause = rawClause.trim();
      const target = resolveRelativeModule(files, path, spec);
      const index = target ? order.indexOf(target) : -1;
      if (!target || index < 0 || /^type\s/.test(clause)) return keepLineBreaks(match);
      const targetSource = files[target] ?? '';
      const statements: string[] = [];
      const defaultLocal = clause.match(/^([\w$]+)\s*(?:,|$)/)?.[1];
      const defaultName = defaultExportName(targetSource, index);
      if (defaultLocal && defaultLocal !== defaultName) statements.push(`var ${defaultLocal} = ${defaultName};`);
      const namespace = clause.match(/\*\s+as\s+([\w$]+)/)?.[1];
      if (namespace) statements.push(`var ${namespace} = { ${exportedBindings(targetSource, index).join(', ')} };`);
      for (const part of (clause.match(/\{([\s\S]*)\}/)?.[1] ?? '').split(',')) {
        const [imported, local] = part.trim().split(/\s+as\s+/);
        if (imported && local && imported !== local && !/^type\s/.test(part.trim())) {
          statements.push(`var ${local} = ${imported};`);
        }
      }
      return keepLineBreaks(match, statements.join(' '));
    },
  );
  if (path === order[order.length - 1]) return source;

  const index = order.indexOf(path);
  source = source
    .replace(/^[ \t]*export\s+(?:\*|\{[^}]*\})\s+from\s+['"][^'"]+['"];?[ \t]*$/mg, (match) => keepLineBreaks(match))
    .replace(/^[ \t]*export\s*\{[^}]*\};?[ \t]*$/mg, (match) => keepLineBreaks(match));
  if (NAMED_DEFAULT_DECLARATION.test(source)) return source.replace(NAMED_DEFAULT_DECLARATION, '$1');
  if (DEFAULT_IDENTIFIER.test(source)) return source.replace(DEFAULT_IDENTIFIER, (match) => keepLineBreaks(match));
  return source.replace(/\bexport\s+default\s+/, `const __faModuleDefault${index} = `);
}

const REACT_BASE_STYLE = `html,body,#root{height:100%}
    body{margin:16px;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial}`;
const REACT_OVERLAY_STYLE = `#_fa_overlay{position:fixed;inset:0;background:#2b0000;color:#ffd6d6;padding:16px;display:none;overflow:auto;z-index:999999;border-top:4px solid #ff5555}
    #_fa_overlay h1{margin:0 0 8px 0;font-size:16px;color:#fff}
    #_fa_overlay pre{white-space:pre-wrap;margin:0}
    #_fa_overlay .meta{opacity:.8;margin:6px 0 0}`;
const REACT_BODY = `<div id="root"></div>
  <div id="_fa_overlay">
    <h1>Something went wrong</h1>
    <pre id="_fa_overlay_msg"></pre>
    <div id="_fa_overlay_meta" class="meta"></div>
  </div>`;

/** What one build of `files` gives the React preview: App and the files it imports as one script, where each starts, and the CSS. */
export interface ReactRenderPayload {
  source: string;
  segments: Array<{ file: string; start: number }>;
  css: string;
}

export function makeReactRenderPayload(files: Record<string, string>): ReactRenderPayload {
  // App and every file it imports run in one script, the imported files first. Only App's default export is the
  // component to render.
  const appPath = REACT_APP_FILES.find((path) => files[path] != null);
  const order = appPath ? relativeModuleOrder(files, appPath) : [];
  const parts = appPath
    ? order.map((path) => ({ file: path.replace(/^src\//, ''), source: shareModuleScope(files, path, order) }))
    : [{ file: 'App.tsx', source: `export default function App(){ return <div>Hello React</div> }` }];
  let nextLine = 1;
  const segments = parts.map(({ file, source }) => {
    const range = { file, start: nextLine };
    nextLine += source.split('\n').length;
    return range;
  });

  return {
    source: rewriteReactModuleToUMD(parts.map(({ source }) => source).join('\n')),
    segments,
    css: files['src/App.css'] ?? files['src/index.css'] ?? files['public/styles.css'] ?? '',
  };
}

function reactAssetUrl(assetBase?: string): (path: string) => string {
  const base =
    assetBase ||
    (typeof window !== 'undefined' && window.location && window.location.origin
      ? window.location.origin
      : '');
  return (path: string) => (base ? new URL(path, base).toString() : path);
}

function reactVendorTags(assetUrl: (path: string) => string): string {
  return `${vendorScriptTag(VENDOR_PATHS.react, assetUrl(`${VENDOR_PATHS.react}?${VENDOR_CORS_QUERY}`), 'crossorigin="anonymous"')}
  ${vendorScriptTag(VENDOR_PATHS.reactDom, assetUrl(`${VENDOR_PATHS.reactDom}?${VENDOR_CORS_QUERY}`), 'crossorigin="anonymous"')}
  ${vendorScriptTag(VENDOR_PATHS.babel, assetUrl(`${VENDOR_PATHS.babel}?${VENDOR_CORS_QUERY}`), 'crossorigin="anonymous"')}`;
}

/**
 * The React preview's runtime: the network stub, the loop guard, the form bridge, the error overlay and boundary, and
 * compileAndRun(src, segments, notify). A one-shot document ('document', every check and the reload mode) also counts
 * its timers here and runs the source it carries; a persistent host ('host') registers an adapter that runs each build
 * the workspace sends (preview-host-kernel.ts).
 */
function reactRuntimeScript(mode: 'document' | 'host', segments: ReactRenderPayload['segments'] = []): string {
  const start = mode === 'document'
    ? `      // The text starts with the line break after the script tag, which would push every line number down by one.
      compileAndRun(
        (document.getElementById('_fa_user_src').textContent || '').replace(/^\\r?\\n/, ''),
        ${JSON.stringify(segments).replace(/</g, '\\u003c')},
        notifyReady
      );`
    : `      window.__FA_PREVIEW_HOST.register({
        render: function(payload, context){
          currentNotify = context.notify;
          context.setUserCss((payload && payload.css) || '');
          compileAndRun(String((payload && payload.source) || ''), (payload && payload.segments) || [], context.notify);
        }
      });`;
  return `
    (function(){
      // Strip common network APIs in the sandboxed preview (keep navigator for libs)
      ['fetch','XMLHttpRequest','WebSocket','EventSource'].forEach(function(k){ try { (self)[k] = undefined; } catch (e) {} });

      ${PREVIEW_LOOP_GUARD}
      const guardLoops = (${faBabelLoopGuard.toString()});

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
          try{ if (el && el.form) return el.form; }catch(_e){}
          try{ if (el && el.closest) return el.closest('form'); }catch(_e){}
          return null;
        }

        document.addEventListener('click', function(e){
          const target = e && e.target;
          const el = (target && target.closest) ? target.closest('button, input') : target;
          if (!isSubmitter(el)) return;
          const form = findForm(el);
          if (!form) return;
          try{ e.preventDefault(); }catch(_e){}
          dispatchSyntheticSubmit(form, el);
        }, true);

        document.addEventListener('keydown', function(e){
          if (!e || e.key !== 'Enter') return;
          const target = e.target;
          if (!(target instanceof Element)) return;
          const tag = target.tagName ? target.tagName.toLowerCase() : '';
          if (tag === 'textarea') return;
          if ((target).isContentEditable) return;
          const form = target.closest ? target.closest('form') : null;
          if (!form) return;
          try{ e.preventDefault(); }catch(_e){}
          const submitter = form.querySelector('button[type=\"submit\"], button:not([type]), input[type=\"submit\"], input[type=\"image\"]');
          dispatchSyntheticSubmit(form, submitter);
        }, true);
      })();

      ${mode === 'document' ? previewScopeScript({ ignoreDocumentEvents: ['selectionchange'] }) : ''}

      // Looked up on every use: a persistent host puts a fresh body in place before each render.
      function overlayParts(){
        return {
          overlay: document.getElementById('_fa_overlay'),
          msg: document.getElementById('_fa_overlay_msg'),
          meta: document.getElementById('_fa_overlay_meta')
        };
      }
      function lifecycleDetail(error, fallback){
        try{
          const value = error && error.message ? error.message : String(error || fallback || 'Preview failed');
          return value.split(/\\r?\\n/, 1)[0].slice(0, 500);
        }catch(_e){
          return String(fallback || 'Preview failed');
        }
      }
      function notifyGlobal(reason, detail){
        try{
          if (typeof window.__FA_NOTIFY_PREVIEW_READY === 'function') {
            window.__FA_NOTIFY_PREVIEW_READY(reason || 'render-ready', detail || '');
            return;
          }
        }catch(_e){}
        try{
          if (window.parent) {
            window.parent.postMessage({
              type: 'FA_PREVIEW_LIFECYCLE',
              version: 2,
              state: String(reason || 'render-ready'),
              error: String(detail || '')
            }, '*');
          }
        }catch(_e){}
      }

      // A one-shot document reports through the page's bridge; a persistent host points this at the render under way.
      let currentNotify = notifyGlobal;
      function notifyReady(reason, detail){
        currentNotify(reason, detail);
      }

      function showOverlay(msg, meta, lifecycleState){
        try{
          const parts = overlayParts();
          parts.msg.textContent = msg || 'Unknown error';
          parts.meta.textContent = meta || '';
          parts.overlay.style.display = 'block';
        }catch{}
        notifyReady(lifecycleState || 'runtime-error', lifecycleDetail(msg, 'Preview failed'));
      }
      function hideOverlay(){
        try{
          const parts = overlayParts();
          parts.overlay.style.display = 'none';
          parts.msg.textContent = '';
          parts.meta.textContent = '';
        }catch{}
      }

      // Global error hooks (runtime)
      window.addEventListener('error', (e) => {
        // Prefer a rich message when we have details
        const basic = String(e && (e.message || e.error || 'Error'));
        const where = (e && e.filename) ? (e.filename + (e.lineno ? (':' + e.lineno + (e.colno ? ':' + e.colno : '')) : '')) : '';
        const stack = e && e.error && e.error.stack ? '\\n\\n' + e.error.stack : '';
        showOverlay(basic + stack, where, 'runtime-error');
      });

      window.addEventListener('unhandledrejection', (e) => {
        const r = e && (e.reason || e.message) || 'Unhandled promise rejection';
        const stack = r && r.stack ? '\\n\\n' + r.stack : '';
        showOverlay(String(r) + stack, '', 'runtime-error');
      });

      // Tiny error boundary to catch render errors
      class FAErrorBoundary extends React.Component {
        constructor(p){ super(p); this.state = { error: null }; }
        static getDerivedStateFromError(error){ return { error }; }
        componentDidCatch(error){ 
          const stack = error && error.stack ? '\\n\\n' + error.stack : '';
          showOverlay(String(error) + stack, '', 'runtime-error');
        }
        render(){ return this.state.error ? null : this.props.children; }
      }

      // React 18's createRoot().render() commits concurrently. Readiness must be
      // tied to the commit itself: requestAnimationFrame is not guaranteed to run
      // in the offscreen opaque iframe used by structured checks.
      // It reports through the notify of the render that mounted it, so a build that commits late cannot speak for a newer one.
      class FACommitSentinel extends React.Component {
        componentDidMount(){ (this.props.notify || notifyReady)('render-ready'); }
        render(){ return this.props.children; }
      }

      // The workspace's files share the script, each starting on its own line; an error names the file it is in.
      function locate(segments, line){
        let segment = segments[0] || { file: 'App.tsx', start: 1 };
        for (const candidate of segments) if (candidate.start <= line) segment = candidate;
        return { file: segment.file, start: segment.start, line: line - segment.start + 1 };
      }

      function formatBabelError(err, src, segments){
        try{
          const message = (err && (err.message || String(err))) || 'Compile error';
          if (!err || !err.loc) return { msg: message, meta: '' };
          // Babel numbers the lines of the whole script; the frame shows the lines of the file the error is in.
          const where = locate(segments, err.loc.line);
          const lines = src.split('\\n');
          const frame = [];
          for (let n = Math.max(where.start, err.loc.line - 2); n <= Math.min(lines.length, err.loc.line + 2); n += 1) {
            if (locate(segments, n).file !== where.file) continue;
            frame.push((n === err.loc.line ? '> ' : '  ') + String(n - where.start + 1).padStart(4) + ' | ' + lines[n - 1]);
            if (n === err.loc.line) frame.push('       | ' + ' '.repeat(Math.max(0, err.loc.column)) + '^');
          }
          const reason = message.split('\\n')[0].replace(/^App\\.tsx:\\s*/, '').replace(/\\s*\\(\\d+:\\d+\\)\\s*$/, '');
          return { msg: reason + '\\n\\n' + frame.join('\\n'), meta: where.file + ':' + where.line + ':' + err.loc.column };
        }catch{
          return { msg: String(err || 'Compile error'), meta: '' };
        }
      }

      // src: App and the files it imports as one script; segments: where each file starts; notify: the render's report.
      function compileAndRun(src, segments, notify){
        let compiled;

        // 1) Compile TS/TSX -> JS with inline sourcemap + stable filename
        try{
          if (!self.Babel || !Babel.transform) {
            showOverlay('The preview compiler could not start.', 'Babel', 'boot-error');
            return;
          }
          const res = Babel.transform(src, {
            filename: 'App.tsx',
            sourceType: 'script',
            presets: [
              ['typescript', { isTSX: true, allExtensions: true }],
              ['react', { development: true, runtime: 'classic' }]
            ],
            plugins: [guardLoops(function(loc){
              const where = locate(segments, loc ? loc.start.line : 1);
              return where.file + ':' + where.line;
            })],
            retainLines: true,
            sourceMaps: 'inline',
            comments: false,
            compact: false
          });
          compiled = (res && res.code) ? (res.code + '\\n//# sourceURL=App.tsx') : '';
        }catch(e){
          const { msg, meta } = formatBabelError(e, src, segments);
          showOverlay(msg, meta, 'compile-error');
          return;
        }

        // 2) Execute compiled JS with React globals in scope
      // 2) Execute compiled JS with React globals in scope
      try {
        hideOverlay();

        const {
          useState,
          useEffect,
          useMemo,
          useRef,
          useReducer,
          useContext,
          createContext,
          useCallback,
        } = React;

        const run = new Function(
          'React',
          'ReactDOM',
          'useState',
          'useEffect',
          'useMemo',
          'useRef',
          'useReducer',
          'useContext',
          'createContext',
          'useCallback',
          // DİKKAT: burada ÇİFTE backslash var
          compiled + '\\n;return (typeof __faDefaultExport !== "undefined") ? __faDefaultExport : ((typeof App !== "undefined") ? App : undefined);'
        );

        const AppRef = run(
          React,
          ReactDOM,
          useState,
          useEffect,
          useMemo,
          useRef,
          useReducer,
          useContext,
          createContext,
          useCallback
        );

        const root = ReactDOM.createRoot(document.getElementById('root'));
        window.__FA_UNMOUNT_PREVIEW = function(){
          try { root.unmount(); } catch (_e) {}
        };
        // memo() and forwardRef() return objects, and those are components too.
        if (typeof AppRef === 'function' || (AppRef && typeof AppRef === 'object')) {
          root.render(
            React.createElement(
              FAErrorBoundary,
              null,
              React.createElement(FACommitSentinel, { notify: notify }, React.createElement(AppRef))
            )
          );
        } else {
          root.render(
            React.createElement(FACommitSentinel, { notify: notify }, React.createElement('div', null, 'No App component exported'))
          );
        }
      } catch (e) {
        const stack = e && e.stack ? '\\n' + e.stack : '';
        const where = (e && e.fileName)
          ? (e.fileName + (e.lineNumber ? (':' + e.lineNumber + (e.columnNumber ? ':' + e.columnNumber : '')) : ''))
          : '';
        showOverlay(String(e) + stack, where || 'App.tsx', 'runtime-error');
      }
    }

${start}
    })();`;
}

export function makeReactPreviewHtml(files: Record<string, string>, assetBase?: string): string {
  const { source, segments, css } = makeReactRenderPayload(files);

  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">
  <title>Preview</title>
  <style>
    ${REACT_BASE_STYLE}
    ${css || ''}
    ${REACT_OVERLAY_STYLE}
  </style>
  ${reactVendorTags(reactAssetUrl(assetBase))}
</head>
<body>
  ${REACT_BODY}

  <!-- Keep user code as plain text; we compile & run with better error reporting -->
  <script id="_fa_user_src" type="text/plain">
${source.replace(/<\/script>/g, '<\\/script>')}
  </script>

  <script>${reactRuntimeScript('document', segments)}
  </script>
</body>
</html>`;
}

/**
 * The persistent React host: the runtimes and the runtime above load once, and each build arrives as a
 * ReactRenderPayload. Its styles keep the one-shot document's order: the base rules, the build's CSS, the overlay.
 */
export function makeReactHostHtml(assetBase?: string): string {
  return makePreviewHostHtml({
    title: 'Preview',
    head: `<style>
    ${REACT_BASE_STYLE}
  </style>
  ${reactVendorTags(reactAssetUrl(assetBase))}`,
    body: REACT_BODY,
    scripts: `<style>
    ${REACT_OVERLAY_STYLE}
  </style>
  <script>${reactRuntimeScript('host')}
  </script>`,
    scope: { ignoreDocumentEvents: ['selectionchange'] },
  });
}
