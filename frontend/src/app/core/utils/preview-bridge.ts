/**
 * Scripts the workspace puts at the top of every framework preview document: in-memory storage and the console bridge.
 * A one-shot document (one per build, and every check) gets them with a fixed token (version 2). A persistent host
 * document (preview-host-kernel.ts) gets the version 3 console bridge, which reads the token of the render under way
 * and starts a new message budget with each render.
 */

/** A preview logging in a loop stops reporting after this many messages, with one line saying so. */
export const PREVIEW_CONSOLE_POST_LIMIT = 300;

/** A string as a JSON literal for an inline script: no character in it can close the script tag or end the line. */
export function scriptStringLiteral(value: string): string {
  return JSON.stringify(value).replace(/[<>\/\u2028\u2029]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

/**
 * The sandboxed preview has no storage (localStorage throws), so it gets empty in-memory stores per document, as checks
 * do. A persistent host empties them before each render with window.__FA_RESET_PREVIEW_STORAGE().
 */
export const PREVIEW_MEMORY_STORAGE = `(function(){var stores=[];function memory(){var items=new Map();stores.push(items);return{get length(){return items.size;},`
  + `key:function(i){var k=Array.from(items.keys())[i];return k===undefined?null:k;},`
  + `getItem:function(k){k=String(k);return items.has(k)?items.get(k):null;},`
  + `setItem:function(k,v){items.set(String(k),String(v));},removeItem:function(k){items.delete(String(k));},`
  + `clear:function(){items.clear();}};}`
  + `['localStorage','sessionStorage'].forEach(function(name){var store=memory();`
  + `try{Object.defineProperty(window,name,{configurable:true,get:function(){return store;}});}catch(_e){}});`
  + `window.__FA_RESET_PREVIEW_STORAGE=function(){stores.forEach(function(items){items.clear();});};`
  + `window.__FA_PREVIEW_STORAGE_SIZE=function(){var n=0;stores.forEach(function(items){n+=items.size;});return n;};})();`;

/**
 * console.log/info/warn/error/debug and uncaught errors are posted to the workspace with the preview's token, then go
 * on to the browser console as before. Values are written as a console writes them (strings bare, objects as JSON, %s
 * and %c in a first string argument filled in), 2,000 characters at most.
 */
function consoleBridge(declareToken: string, tokenExpression: string, version: 2 | 3, resettable: boolean): string {
  return `(function(){${declareToken}var sent=0;var LIMIT=${PREVIEW_CONSOLE_POST_LIMIT};`
    + `function fmt(v){try{if(typeof v==='string')return v;if(v===undefined)return 'undefined';`
    + `if(typeof v==='function')return '[Function'+(v.name?' '+v.name:'')+']';if(typeof v==='bigint')return String(v)+'n';`
    + `if(typeof v==='symbol')return String(v);if(v instanceof Error)return (v.name||'Error')+': '+v.message;`
    + `if(v&&v.nodeType===1)return '<'+String(v.tagName).toLowerCase()+'>';var seen=[];`
    + `return JSON.stringify(v,function(k,x){if(typeof x==='bigint')return String(x)+'n';if(x===undefined)return 'undefined';`
    + `if(typeof x==='function')return '[Function]';if(x&&typeof x==='object'){if(seen.indexOf(x)!==-1)return '[Circular]';seen.push(x);}return x;});`
    + `}catch(e){try{return String(v);}catch(_e){return '[value]';}}}`
    + `function text(args){var list=Array.prototype.slice.call(args);var head='';`
    + `if(typeof list[0]==='string'&&list[0].indexOf('%')!==-1){head=list.shift().replace(/%[sdifoOc%]/g,function(m){`
    + `if(m==='%%')return '%';if(!list.length)return m;var a=list.shift();if(m==='%c')return '';`
    + `if(m==='%d'||m==='%i')return String(parseInt(a,10));if(m==='%f')return String(parseFloat(a));return fmt(a);});}`
    + `var rest=list.map(fmt).join(' ');return (head&&rest?head+' '+rest:head||rest).slice(0,2000);}`
    + `function send(level,message){try{window.parent.postMessage({type:'FA_PREVIEW_CONSOLE',version:${version},token:${tokenExpression},level:level,message:message},'*');}catch(_e){}}`
    + `function post(level,message){if(sent>=LIMIT){if(sent===LIMIT){sent++;send('warn','The preview logged more than '+LIMIT+' messages; the rest are not shown here.');}return;}sent++;send(level,message);}`
    + (resettable ? `window.__FA_RESET_PREVIEW_CONSOLE=function(){sent=0;};` : '')
    + `['log','info','warn','error','debug'].forEach(function(name){var original=console[name];if(typeof original!=='function')return;`
    + `console[name]=function(){try{post(name==='debug'?'log':name,text(arguments));}catch(_e){}return original.apply(console,arguments);};});`
    + `window.addEventListener('error',function(e){var err=e&&e.error;post('error',err&&err.message?(err.name||'Error')+': '+err.message:String((e&&e.message)||'Script error'));});`
    + `window.addEventListener('unhandledrejection',function(e){post('error','Unhandled promise rejection: '+fmt(e&&e.reason));});})();`;
}

/** The console bridge of a one-shot document: every message carries this document's token (protocol version 2). */
export function previewConsoleBridge(token: string): string {
  return consoleBridge(`var token=${scriptStringLiteral(token)};`, 'token', 2, false);
}

/**
 * The console bridge of a persistent host (protocol version 3): each message carries the token of the render under way,
 * and window.__FA_RESET_PREVIEW_CONSOLE() gives the next render a message budget of its own.
 */
export function previewHostConsoleBridge(): string {
  return consoleBridge('', 'window.__FA_PREVIEW_RENDER_TOKEN', 3, true);
}
