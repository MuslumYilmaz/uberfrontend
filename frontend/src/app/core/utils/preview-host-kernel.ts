import { PREVIEW_MEMORY_STORAGE, previewHostConsoleBridge } from './preview-bridge';
import { PreviewScopeOptions, previewScopeScript } from './preview-scope';

/** The Content-Security-Policy of every framework preview document. */
export const PREVIEW_CSP = "default-src 'none'; img-src data: blob: https:; style-src 'self' 'unsafe-inline' https:; "
  + "script-src 'self' 'unsafe-inline' 'unsafe-eval' blob: https: http:; connect-src https: data: blob:; font-src data: https:; "
  + "base-uri 'none'; form-action 'none';";

/**
 * A persistent preview host: one document a task's preview frame keeps, which renders every build the workspace sends
 * (protocol version 3, preview-host-protocol.ts) instead of loading a new document for each.
 *
 * Before each render after the first, the kernel takes the last build down:
 * - calls window.__FA_UNMOUNT_PREVIEW, which the framework's runtime sets when it mounts (a failure asks for a new host);
 * - clears the timers, intervals, animation frames and document and window listeners the build started (preview-scope.ts);
 * - empties the in-memory storage, puts back the body, the <html> attributes and the title the host started with,
 *   removes what the build added to <head>, and empties the user stylesheet (#_fa_user_css).
 * A build that defined a custom element cannot be taken down (a page defines a name once), so the next render answers
 * 'needs-reload' and the workspace loads a new host.
 *
 * The framework's scripts register an adapter with window.__FA_PREVIEW_HOST.register({ render(payload, context) }).
 * render looks up the DOM it needs on every call (the body is replaced), mounts the build and reports through
 * context.notify(reason, detail), which speaks for that render only: a build that reports late is ignored.
 * window.__FA_NOTIFY_PREVIEW_READY, which the runtimes already call, speaks for the render under way.
 */
export interface PreviewHostDocument {
  title: string;
  /** Styles and vendor script tags; the user stylesheet slot (#_fa_user_css) follows them. */
  head?: string;
  /** The markup every render starts from, such as the root element and the error overlay. */
  body: string;
  /** Script elements that run once, after the runtimes: the framework's helpers and its adapter. */
  scripts: string;
  /** Options of the render scope (preview-scope.ts); host mode is implied. */
  scope?: Omit<PreviewScopeOptions, 'host'>;
}

export function makePreviewHostHtml(doc: PreviewHostDocument): string {
  return `<!doctype html>
<html>
<head>
  <meta charset="utf-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">
  <title>${escapeText(doc.title)}</title>
  <script>${PREVIEW_HOST_KERNEL}</script>
  ${doc.head ?? ''}
  <style id="_fa_user_css"></style>
  <script>${previewScopeScript({ ...doc.scope, host: true })}</script>
  ${doc.scripts}
</head>
<body>${doc.body}</body>
</html>`;
}

function escapeText(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const PREVIEW_HOST_KERNEL = String.raw`(function(){
  var state = { token: null, seq: 0, adapter: null, ready: false, pending: null, scopeBegun: false,
    needsReload: '', customElements: [], snapshot: null };

  function post(message){
    try { window.parent.postMessage(message, '*'); } catch (_e) {}
  }
  function firstLine(value){
    try {
      var text = value && typeof value === 'object' && 'message' in value ? value.message : value;
      return String(text || '').split(/\r?\n/, 1)[0].slice(0, 500);
    } catch (_e) { return ''; }
  }
  function normalize(reason){
    if (reason === 'error') return 'runtime-error';
    if (reason === 'compile-error' || reason === 'boot-error' || reason === 'runtime-error' || reason === 'needs-reload') return reason;
    return 'render-ready';
  }
  function report(token, reason, detail){
    post({ type: 'FA_PREVIEW_LIFECYCLE', version: 3, token: token, state: normalize(reason), error: firstLine(detail) });
  }
  window.__FA_NOTIFY_PREVIEW_READY = function(reason, detail){
    if (state.token) report(state.token, reason, detail);
  };

  ${PREVIEW_MEMORY_STORAGE}
  ${previewHostConsoleBridge()}

  try {
    var registry = window.customElements;
    if (registry && typeof registry.define === 'function') {
      var define = registry.define.bind(registry);
      registry.define = function(name, constructor, options){
        if (state.scopeBegun) {
          state.customElements.push(String(name));
          if (!state.needsReload) {
            state.needsReload = 'The last build defined the custom element <' + String(name) + '>, which a page can define only once.';
          }
        }
        return define(name, constructor, options);
      };
    }
  } catch (_e) {}

  function attributesOf(element){
    var list = [];
    for (var i = 0; i < element.attributes.length; i += 1) list.push([element.attributes[i].name, element.attributes[i].value]);
    return list;
  }
  function restoreAttributes(element, list){
    for (var i = element.attributes.length - 1; i >= 0; i -= 1) element.removeAttribute(element.attributes[i].name);
    list.forEach(function(pair){ element.setAttribute(pair[0], pair[1]); });
  }
  function takeSnapshot(){
    state.snapshot = {
      head: Array.prototype.slice.call(document.head ? document.head.childNodes : []),
      html: attributesOf(document.documentElement),
      body: document.body ? document.body.cloneNode(true) : document.createElement('body'),
      title: document.title
    };
  }
  function restoreDocument(){
    var snapshot = state.snapshot;
    if (!snapshot) return;
    var head = document.head;
    if (head) {
      Array.prototype.slice.call(head.childNodes).forEach(function(node){
        if (snapshot.head.indexOf(node) === -1) head.removeChild(node);
      });
    }
    restoreAttributes(document.documentElement, snapshot.html);
    var body = snapshot.body.cloneNode(true);
    if (document.body) document.documentElement.replaceChild(body, document.body);
    else document.documentElement.appendChild(body);
    if (document.title !== snapshot.title) document.title = snapshot.title;
    var css = document.getElementById('_fa_user_css');
    if (css) css.textContent = '';
  }

  function render(token, payload){
    state.seq += 1;
    var seq = state.seq;
    state.token = token;
    window.__FA_PREVIEW_RENDER_TOKEN = token;
    if (typeof window.__FA_RESET_PREVIEW_CONSOLE === 'function') window.__FA_RESET_PREVIEW_CONSOLE();
    if (state.needsReload) { report(token, 'needs-reload', state.needsReload); return; }
    if (!state.adapter || typeof state.adapter.render !== 'function') {
      report(token, 'boot-error', 'The preview host has no renderer.');
      return;
    }
    if (state.scopeBegun) {
      var unmount = window.__FA_UNMOUNT_PREVIEW;
      window.__FA_UNMOUNT_PREVIEW = undefined;
      if (typeof unmount === 'function') {
        try { unmount(); } catch (error) {
          state.needsReload = 'The last build failed to unmount: ' + firstLine(error);
          report(token, 'needs-reload', state.needsReload);
          return;
        }
      }
      if (typeof window.__FA_RESET_PREVIEW_SCOPE === 'function') window.__FA_RESET_PREVIEW_SCOPE();
      if (typeof window.__FA_RESET_PREVIEW_STORAGE === 'function') window.__FA_RESET_PREVIEW_STORAGE();
      restoreDocument();
    } else {
      state.scopeBegun = true;
      if (typeof window.__FA_BEGIN_PREVIEW_SCOPE === 'function') window.__FA_BEGIN_PREVIEW_SCOPE();
    }
    var context = {
      token: token,
      isCurrent: function(){ return seq === state.seq; },
      notify: function(reason, detail){ if (seq === state.seq) report(token, reason, detail); },
      setUserCss: function(css){
        var element = document.getElementById('_fa_user_css');
        if (element) element.textContent = String(css || '');
      }
    };
    try {
      var result = state.adapter.render(payload, context);
      if (result && typeof result.then === 'function') {
        result.then(null, function(error){ context.notify('boot-error', firstLine(error)); });
      }
    } catch (error) {
      report(token, 'boot-error', firstLine(error));
    }
  }

  function flush(){
    if (!state.ready || !state.adapter || !state.pending) return;
    var pending = state.pending;
    state.pending = null;
    render(pending.token, pending.payload);
  }
  // A build renders in a turn of its own, after the messages that already wait: of the builds that queued up while the
  // last one kept the frame busy, only the newest runs.
  var renderTurn = new MessageChannel();
  renderTurn.port1.onmessage = flush;
  window.__FA_PREVIEW_HOST = {
    register: function(adapter){
      state.adapter = adapter;
      flush();
    }
  };
  window.addEventListener('message', function(event){
    if (event.source !== window.parent) return;
    var data = event.data;
    if (!data || data.version !== 3 || typeof data.token !== 'string') return;
    if (data.type === 'FA_PREVIEW_RENDER') {
      state.pending = { token: data.token, payload: data.payload };
      renderTurn.port2.postMessage(0);
    } else if (data.type === 'FA_PREVIEW_DEBUG' && data.token === state.token) {
      post({
        type: 'FA_PREVIEW_DEBUG_REPLY', version: 3, token: state.token,
        scope: typeof window.__FA_GET_PREVIEW_SCOPE === 'function' ? window.__FA_GET_PREVIEW_SCOPE() : null,
        storageItems: typeof window.__FA_PREVIEW_STORAGE_SIZE === 'function' ? window.__FA_PREVIEW_STORAGE_SIZE() : 0,
        customElements: state.customElements.slice(),
        needsReload: state.needsReload
      });
    }
  });
  function onLoaded(){
    takeSnapshot();
    state.ready = true;
    post({ type: 'FA_PREVIEW_HOST_READY', version: 3, hostId: String(window.__FA_PREVIEW_HOST_ID || '') });
    flush();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', onLoaded, { once: true });
  else onLoaded();
})();`;
