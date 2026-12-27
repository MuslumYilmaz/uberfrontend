import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

// The previews compile a guard into every loop of the reader's code. The preview document gets the source of the
// compiler functions, so the test rebuilds them from that source alone, and compiles with the compilers it loads.
const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const modulePath = path.join(scriptDir, '../src/app/core/utils/preview-loop-guard.ts');
const moduleJs = ts.transpileModule(fs.readFileSync(modulePath, 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ES2022 },
}).outputText;
const guard = await import(`data:text/javascript,${encodeURIComponent(moduleJs)}`);
const rebuilt = (fn) => new Function(`return (${fn.toString()});`)();
const faBabelLoopGuard = rebuilt(guard.faBabelLoopGuard);
const faTsLoopGuard = rebuilt(guard.faTsLoopGuard);
const require = createRequire(import.meta.url);
const Babel = require('../src/assets/vendor/babel/babel.min.js');
const vendoredTs = require('../src/assets/vendor/typescript/typescript.js');

const compileWithTs = (compiler) => (source) => compiler.transpileModule(source, {
  compilerOptions: { target: compiler.ScriptTarget.ES2022, module: compiler.ModuleKind.ESNext, experimentalDecorators: true },
  fileName: 'app.ts',
  transformers: { before: [faTsLoopGuard(compiler, 'app.ts')] },
}).outputText;
const compilers = [
  ['babel', (source) => Babel.transform(source, {
    filename: 'app.ts',
    sourceType: 'script',
    presets: [['typescript', { allExtensions: true }]],
    plugins: [faBabelLoopGuard((loc) => `app.ts:${loc.start.line}`)],
    retainLines: true,
  }).code],
  [`typescript ${ts.version}`, compileWithTs(ts)],
  [`vendored typescript ${vendoredTs.version}`, compileWithTs(vendoredTs)],
];

/** Delivers in a later turn, like the browser's, without keeping this process alive as Node's own ports do. */
class MessageChannel {
  port1 = { onmessage: null };
  port2 = { postMessage: () => setImmediate(() => this.port1.onmessage()) };
}

/** A page with the guard installed and a clock the test moves; `advance` is what the compiled code calls to spend time. */
function page() {
  const window = {};
  let time = 0;
  new Function('window', 'performance', 'MessageChannel', guard.PREVIEW_LOOP_GUARD)(window, { now: () => time }, MessageChannel);
  const run = (js, ...args) => new Function('__FA_LOOP', '__FA_LOOP_TICK', 'advance', `${js}\nreturn main;`)(
    window.__FA_LOOP, window.__FA_LOOP_TICK, (ms) => { time += ms; },
  )(...args);
  return { run };
}
const nextTurn = () => new Promise((resolve) => setTimeout(resolve, 5));
const LIMIT = guard.PREVIEW_LOOP_LIMIT_MS;

const EVERY_SHAPE = `
function main() {
  const out: number[] = [];
  outer: for (let i = 0; i < 4; i += 1) {
    for (const j of [1, 2, 3]) {
      if (j === 3) continue outer;
      out.push(i * 10 + j);
    }
  }
  if (out.length > 3) while (out.length > 6) out.pop();
  else do { out.push(1); } while (out.length < 3);
  switch (out.length) {
    case 6: for (const key in { a: 1, bb: 2 }) out.push(key.length); break;
    default: for (;;) break;
  }
  first: second: while (true) { out.push(7); break first; }
  while (false);
  const later: Array<() => number> = [];
  for (let i = 0; i < 3; i += 1) later.push(() => i);
  function* ids() { let next = 0; while (true) yield next++; }
  const generated = ids();
  return [out, later.map((read) => read()), generated.next().value, generated.next().value];
}`;

for (const [label, compile] of compilers) {
  // The guard changes nothing about a loop that ends, whatever its shape, label or place.
  {
    const js = compile(EVERY_SHAPE);
    assert.equal(js.split('__FA_LOOP()').length - 1, 10, `${label}: a loop has no guard`);
    assert.deepEqual(page().run(js), [[1, 2, 11, 12, 21, 22, 1, 2, 7], [0, 1, 2], 0, 1], label);
  }

  // A loop that never ends throws, and the error names its line.
  for (const loop of [
    'while (true) { advance(10); }',
    'while (true) advance(10);',
    'for (;;) { advance(10); }',
    'do { advance(10); } while (true);',
    'again: while (true) { advance(10); continue again; }',
    'if (true) for (;;) advance(10);',
    'for (const x of (function* () { while (true) yield 1; })()) advance(10 * x);',
  ]) {
    const { run } = page();
    assert.throws(() => run(compile(`function main() {\n  const n = 1;\n  ${loop}\n  return n;\n}`)), (error) => {
      assert.equal(error.message, 'Stopped a loop that ran for more than 1 second without ending (app.ts:3). '
        + 'Check the condition that should end it.');
      return true;
    }, `${label}: ${loop}`);
  }

  // A long loop inside its limit runs to its end.
  assert.equal(page().run(compile(`function main(ms: number) { let n = 0; while (n < 1000) { n += 1; advance(ms); } return n; }`), (LIMIT - 1) / 1000), 1000, label);

  // After a stop, the loops of the same turn throw at once; the next turn starts clean.
  {
    const { run } = page();
    const js = compile('function main(limit: number) { let n = 0; while (n < limit) { n += 1; advance(10); } return n; }');
    assert.throws(() => run(js, Infinity), /Stopped a loop/, label);
    assert.throws(() => run(js, 1), /Stopped a loop/, `${label}: another loop of the turn ran`);
    await nextTurn();
    assert.equal(run(js, 3), 3, `${label}: a loop of the next turn did not run`);
  }

  // A loop that waits for something in each round may go on for as long as it likes; one that only awaits a settled
  // promise never lets the page go on.
  {
    const waits = compile(`async function main(wait: () => Promise<void>) { let n = 0; while (n < 200) { n += 1; advance(100); await wait(); } return n; }`);
    assert.equal(await page().run(waits, () => new Promise((resolve) => setImmediate(resolve))), 200, label);
    await assert.rejects(page().run(waits, () => Promise.resolve()), /Stopped a loop/, label);
  }
}

console.log(`[preview-loop-guard] ${compilers.length} compilers: every loop shape keeps its result, endless loops stop`);
