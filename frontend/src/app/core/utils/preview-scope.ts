/**
 * The timers and listeners a framework preview's code starts, counted so the checks can find what it leaves behind
 * (`expectNoPreviewLeaks`, `expectNoPreviewTimers` in opaque-dom-check-runner.ts), and, in a persistent host, cleared
 * before the next render. Every preview builder writes this script after the vendor runtimes, so a runtime's own timers
 * and listeners, set up while it loads, are never counted.
 *
 * A one-shot document (one per build, and every check) counts from the moment the script runs:
 * - window.__FA_GET_PREVIEW_LEAKS(): { timers, documentListeners } still active.
 * - window.__FA_MARK_PREVIEW_TIMER_BASELINE() and window.__FA_GET_PREVIEW_TIMER_LEAKS(): timers started since the mark.
 *
 * A persistent host (`host: true`) counts only from window.__FA_BEGIN_PREVIEW_SCOPE(), which its kernel calls before the
 * first render, so the host's own set-up is never touched. It also follows window listeners and animation frames, and
 * window.__FA_RESET_PREVIEW_SCOPE() clears everything followed: the next render starts with nothing of the last one
 * running. window.__FA_GET_PREVIEW_SCOPE() reports what is followed.
 *
 * Timers keep the behavior the previews have always had, extra arguments to setTimeout and setInterval included (they are
 * not passed on), so the preview and the checks run the same code the same way.
 */
export interface PreviewScopeOptions {
  /** Document events a framework listens to for the life of the document, never counted or cleared (React's selectionchange). */
  ignoreDocumentEvents?: readonly string[];
  /** Reach EventTarget's methods on every call, so a later patch of EventTarget (zone.js in Angular) is honored. */
  resolveListenersPerCall?: boolean;
  /** Persistent host mode: count from the start of the first render, follow window listeners and animation frames, and clear. */
  host?: boolean;
}

export function previewScopeScript(options: PreviewScopeOptions = {}): string {
  const ignored = JSON.stringify([...(options.ignoreDocumentEvents ?? [])]).replace(/</g, '\\u003c');
  return options.host ? hostScopeScript(ignored) : oneShotScopeScript(ignored, !!options.resolveListenersPerCall);
}

const TIMER_WRAPPERS = `
  window.setTimeout = function(fn, delay){
    let id;
    const wrapped = function(){
      activeTimers.delete(id);
      if (typeof fn === 'function') return fn.apply(this, arguments);
      try { return (0, eval)(String(fn)); } catch (_e) { return undefined; }
    };
    id = originalSetTimeout(wrapped, delay);
    TRACK_TIMER;
    return id;
  };
  window.clearTimeout = function(id){
    activeTimers.delete(id);
    return originalClearTimeout(id);
  };
  window.setInterval = function(fn, delay){
    const id = originalSetInterval(fn, delay);
    TRACK_TIMER;
    return id;
  };
  window.clearInterval = function(id){
    activeTimers.delete(id);
    return originalClearInterval(id);
  };
  window.__FA_MARK_PREVIEW_TIMER_BASELINE = function(){
    timerBaseline = new Set(activeTimers);
  };
  window.__FA_GET_PREVIEW_TIMER_LEAKS = function(){
    let count = 0;
    activeTimers.forEach(function(id){
      if (!timerBaseline.has(id)) count += 1;
    });
    return count;
  };`;

const TIMER_ORIGINALS = `
  const originalSetTimeout = window.setTimeout.bind(window);
  const originalClearTimeout = window.clearTimeout.bind(window);
  const originalSetInterval = window.setInterval.bind(window);
  const originalClearInterval = window.clearInterval.bind(window);
  const activeTimers = new Set();
  let timerBaseline = new Set();`;

function oneShotScopeScript(ignored: string, perCall: boolean): string {
  const listenerMethods = perCall
    // Resolve these per call: zone.js patches EventTarget later, and a listener that
    // skips the patch never triggers Angular change detection.
    ? `
  const addDocumentListener = function(type, listener, options){
    return EventTarget.prototype.addEventListener.call(document, type, listener, options);
  };
  const removeDocumentListener = function(type, listener, options){
    return EventTarget.prototype.removeEventListener.call(document, type, listener, options);
  };`
    : `
  const addDocumentListener = document.addEventListener.bind(document);
  const removeDocumentListener = document.removeEventListener.bind(document);`;
  return `(function(){${TIMER_ORIGINALS}${listenerMethods}
  const ignoredDocumentEvents = new Set(${ignored});
  const documentListeners = new Set();
${TIMER_WRAPPERS.replace(/TRACK_TIMER/g, 'activeTimers.add(id)')}
  document.addEventListener = function(type, listener, options){
    if (listener && !ignoredDocumentEvents.has(type)) documentListeners.add(type + ':' + String(listener));
    return addDocumentListener(type, listener, options);
  };
  document.removeEventListener = function(type, listener, options){
    if (listener && !ignoredDocumentEvents.has(type)) documentListeners.delete(type + ':' + String(listener));
    return removeDocumentListener(type, listener, options);
  };
  window.__FA_GET_PREVIEW_LEAKS = function(){
    return { timers: activeTimers.size, documentListeners: documentListeners.size };
  };
})();`;
}

function hostScopeScript(ignored: string): string {
  return `(function(){${TIMER_ORIGINALS}
  const ignoredDocumentEvents = new Set(${ignored});
  const listeners = [];
  const animationFrames = new Set();
  let cancelAnimationFrames = function(){};
  let scopeOpen = false;
${TIMER_WRAPPERS.replace(/TRACK_TIMER/g, 'if (scopeOpen) activeTimers.add(id)')}
  function captureOf(options){
    return typeof options === 'boolean' ? options : !!(options && options.capture);
  }
  function indexOfListener(target, type, listener, capture){
    for (let i = 0; i < listeners.length; i += 1) {
      const entry = listeners[i];
      if (entry.target === target && entry.type === type && entry.listener === listener && entry.capture === capture) return i;
    }
    return -1;
  }
  // Resolved per call, so a later patch of EventTarget (zone.js) is honored.
  [document, window].forEach(function(target){
    target.addEventListener = function(type, listener, options){
      const followed = scopeOpen && listener && !(target === document && ignoredDocumentEvents.has(type));
      if (followed && indexOfListener(target, type, listener, captureOf(options)) === -1) {
        listeners.push({ target: target, type: type, listener: listener, capture: captureOf(options), options: options });
      }
      return EventTarget.prototype.addEventListener.call(target, type, listener, options);
    };
    target.removeEventListener = function(type, listener, options){
      const index = indexOfListener(target, type, listener, captureOf(options));
      if (index !== -1) listeners.splice(index, 1);
      return EventTarget.prototype.removeEventListener.call(target, type, listener, options);
    };
  });
  if (typeof window.requestAnimationFrame === 'function') {
    const originalRequestAnimationFrame = window.requestAnimationFrame.bind(window);
    const originalCancelAnimationFrame = window.cancelAnimationFrame.bind(window);
    window.requestAnimationFrame = function(callback){
      if (typeof callback !== 'function') return originalRequestAnimationFrame(callback);
      let id;
      id = originalRequestAnimationFrame(function(time){
        animationFrames.delete(id);
        return callback(time);
      });
      if (scopeOpen) animationFrames.add(id);
      return id;
    };
    window.cancelAnimationFrame = function(id){
      animationFrames.delete(id);
      return originalCancelAnimationFrame(id);
    };
    cancelAnimationFrames = function(){
      Array.from(animationFrames).forEach(function(id){
        try { window.cancelAnimationFrame(id); } catch (_e) {}
        originalCancelAnimationFrame(id);
      });
      animationFrames.clear();
    };
  }
  function count(target){
    let n = 0;
    listeners.forEach(function(entry){ if (entry.target === target) n += 1; });
    return n;
  }
  window.__FA_GET_PREVIEW_LEAKS = function(){
    return { timers: activeTimers.size, documentListeners: count(document) };
  };
  window.__FA_GET_PREVIEW_SCOPE = function(){
    return { timers: activeTimers.size, documentListeners: count(document), windowListeners: count(window), animationFrames: animationFrames.size };
  };
  window.__FA_BEGIN_PREVIEW_SCOPE = function(){
    scopeOpen = true;
  };
  // Cleared through the page's own clearTimeout, clearInterval and cancelAnimationFrame first: zone.js (Angular) keeps
  // each timer and frame it wraps, and the code that started it, until its own clear runs. Then natively, in case a
  // build replaced them.
  window.__FA_RESET_PREVIEW_SCOPE = function(){
    Array.from(activeTimers).forEach(function(id){
      try { window.clearTimeout(id); } catch (_e) {}
      try { window.clearInterval(id); } catch (_e) {}
      originalClearTimeout(id);
      originalClearInterval(id);
    });
    activeTimers.clear();
    timerBaseline = new Set();
    cancelAnimationFrames();
    listeners.splice(0).forEach(function(entry){
      try { EventTarget.prototype.removeEventListener.call(entry.target, entry.type, entry.listener, entry.options); } catch (_e) {}
    });
  };
})();`;
}
