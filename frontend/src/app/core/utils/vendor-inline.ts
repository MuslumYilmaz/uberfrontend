/**
 * The vendor runtimes of the framework previews (React, Vue, Angular), written into the preview document instead of
 * loaded by it.
 *
 * The live preview and every framework check run in a frame sandboxed to an opaque origin, and Chromium keeps such a
 * frame out of the HTTP cache: a `<script src>` there downloads Babel or TypeScript again on every rebuild and every
 * check. The workspace fetches each file once with the page's own cache (VendorSourceCacheService), and
 * inlineVendorScripts() swaps each marked tag for the file's text. A tag whose file is not at hand keeps its src and
 * loads the way it always did.
 */

export type PreviewVendorTech = 'react' | 'vue' | 'angular';

export const VENDOR_PATHS = {
  react: '/assets/vendor/react/react.production.min.js',
  reactDom: '/assets/vendor/react-dom/react-dom.production.min.js',
  babel: '/assets/vendor/babel/babel.min.js',
  vue: '/assets/vendor/vue/vue.global.js',
  vueCompilerSfc: '/assets/vendor/vue/compiler-sfc.global.js',
  typescript: '/assets/vendor/typescript/typescript.js',
} as const;

/** The vendor files each preview loads, in the order its document runs them. */
export const PREVIEW_VENDOR_SCRIPTS: Readonly<Record<PreviewVendorTech, readonly string[]>> = {
  react: [VENDOR_PATHS.react, VENDOR_PATHS.reactDom, VENDOR_PATHS.babel],
  vue: [VENDOR_PATHS.vue, VENDOR_PATHS.vueCompilerSfc, VENDOR_PATHS.babel],
  angular: [VENDOR_PATHS.typescript],
};

/** A builder's vendor script tag, marked with the file's path for inlineVendorScripts(); its src is the fallback. */
export function vendorScriptTag(path: string, src: string, attributes = ''): string {
  return `<script${attributes ? ` ${attributes}` : ''} data-fa-vendor="${path}" src="${src}"></script>`;
}

// Runs the file's text as a script element of its own, so it behaves as the file would: a classic script, run at once
// and in order, whose top-level declarations are globals. Both elements then leave the document, which would otherwise
// keep a second copy of the text.
const RUN_VENDOR_TEXT = '(function(text){var current=document.currentScript;var script=document.createElement("script");'
  + 'script.text=text;(document.head||document.documentElement).appendChild(script);script.remove();'
  + 'if(current)current.remove();})';

/**
 * The vendor file as an inline script element. The text travels inside a string with every "<", ">" and non-ASCII
 * character escaped: written into the element as it is, a "<!--" followed by a "<script" (Vue's compiler has both) puts
 * the HTML parser in a state where the closing tag no longer ends the script, and the rest of the document is lost.
 * The sourceURL keeps the file's own address in errors and stack traces.
 */
export function inlineVendorScriptTag(path: string, source: string, sourceUrl: string): string {
  const text = `${source}\n//# sourceURL=${sourceUrl}`;
  return `<script data-fa-vendor-inline="${path}">${RUN_VENDOR_TEXT}(${scriptSafeStringLiteral(text)});</script>`;
}

/** A JS string literal with no "<", ">" or non-ASCII character in it, safe as the text of an HTML script element. */
export function scriptSafeStringLiteral(value: string): string {
  return JSON.stringify(value).replace(/[<>\u007f-\uffff]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

const VENDOR_TAG = /<script\b[^>]*?\sdata-fa-vendor="([^"]+)"[^>]*><\/script>/g;

/** Replaces each marked vendor tag whose file is in `inlineTags` with that file's inline script, and leaves the rest. */
export function inlineVendorScripts(html: string, inlineTags: ReadonlyMap<string, string>): string {
  if (!html || !inlineTags.size) return html;
  // A replacer function, so the file's text goes in as it is: a "$&" in it is not read as a replacement pattern.
  return html.replace(VENDOR_TAG, (tag, path: string) => inlineTags.get(path) ?? tag);
}
