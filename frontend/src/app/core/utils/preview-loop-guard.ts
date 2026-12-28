/**
 * Stops a loop of the reader's code that never ends, such as a half-typed `while (true) {}`. The previews run the code
 * after every edit, and such a loop kept the frame's process busy for good: the next builds, "Rebuild preview" and the
 * checks all waited for it until the page was reloaded.
 *
 * Every preview compiler puts a call before each loop and one at the start of its body (faBabelLoopGuard for React and
 * Vue, faTsLoopGuard for Angular), and every preview document defines what they call (PREVIEW_LOOP_GUARD). A loop that
 * runs for PREVIEW_LOOP_LIMIT_MS without giving the page a turn throws an error that names its place. A loop that waits
 * in between, or a generator asked for its next value later, is timed anew in each turn. Once a loop was stopped, the
 * other loops of that turn throw at once, so a framework that tries the failed render again does not wait again.
 *
 * Both compiler functions are self-contained on purpose: the builders write their source into the preview document.
 */
export const PREVIEW_LOOP_LIMIT_MS = 1_000;

/** Defines __FA_LOOP and __FA_LOOP_TICK. It runs before the reader's code, which could replace what it uses. */
export const PREVIEW_LOOP_GUARD = String.raw`(function(){
  const now = performance.now.bind(performance);
  const nextTurn = new MessageChannel();
  let turn = 0;
  let waiting = false;
  let stopped = null;
  nextTurn.port1.onmessage = function(){ turn += 1; waiting = false; stopped = null; };
  window.__FA_LOOP = function(){
    if (stopped) throw stopped;
    return { count: 0, turn: -1, start: 0 };
  };
  window.__FA_LOOP_TICK = function(loop, place){
    // Most loops end before their first look at the clock.
    loop.count += 1;
    if (loop.count & 63) return;
    if (stopped) throw stopped;
    if (loop.turn !== turn) {
      loop.turn = turn;
      loop.start = now();
      if (!waiting) { waiting = true; nextTurn.port2.postMessage(0); }
      return;
    }
    if (now() - loop.start < ${PREVIEW_LOOP_LIMIT_MS}) return;
    stopped = new Error('Stopped a loop that ran for more than ${PREVIEW_LOOP_LIMIT_MS / 1_000} second without ending (' + place + '). Check the condition that should end it.');
    throw stopped;
  };
})();`;

/** A Babel plugin. `placeOf` names a loop from its location in the compiled source, such as "App.tsx:6". */
export function faBabelLoopGuard(placeOf: (loc: any) => string): (babel: any) => any {
  return function ({ types: t }: any) {
    const guarded = new WeakSet<object>();
    return {
      visitor: {
        Loop(path: any) {
          if (guarded.has(path.node)) return;
          guarded.add(path.node);
          const loop = path.scope.generateUidIdentifier('faLoop');
          path.ensureBlock();
          path.node.body.body.unshift(t.expressionStatement(
            t.callExpression(t.identifier('__FA_LOOP_TICK'), [t.cloneNode(loop), t.stringLiteral(placeOf(path.node.loc))]),
          ));
          // Before the label, so that "continue label" still names the loop.
          let statement = path;
          while (statement.parentPath.isLabeledStatement()) statement = statement.parentPath;
          statement.insertBefore(t.variableDeclaration('const', [
            t.variableDeclarator(loop, t.callExpression(t.identifier('__FA_LOOP'), [])),
          ]));
        },
      },
    };
  };
}

/** The same as a TypeScript transformer; `ts` is the TypeScript the preview document loads. */
export function faTsLoopGuard(ts: any, fileName: string): (context: any) => (sourceFile: any) => any {
  return function (context: any) {
    const factory = context.factory;
    return function (sourceFile: any) {
      function placeOf(loop: any): string {
        const original = ts.getOriginalNode(loop);
        if (original.pos < 0) return fileName;
        return fileName + ':' + (ts.getLineAndCharacterOfPosition(sourceFile, original.getStart(sourceFile)).line + 1);
      }
      function withBody(loop: any, body: any): any {
        if (ts.isForStatement(loop)) return factory.updateForStatement(loop, loop.initializer, loop.condition, loop.incrementor, body);
        if (ts.isForInStatement(loop)) return factory.updateForInStatement(loop, loop.initializer, loop.expression, body);
        if (ts.isForOfStatement(loop)) return factory.updateForOfStatement(loop, loop.awaitModifier, loop.initializer, loop.expression, body);
        if (ts.isWhileStatement(loop)) return factory.updateWhileStatement(loop, loop.expression, body);
        return factory.updateDoStatement(loop, body, loop.expression);
      }
      function visit(node: any): any {
        const labels: any[] = [];
        let statement = node;
        while (ts.isLabeledStatement(statement)) {
          labels.unshift(statement);
          statement = statement.statement;
        }
        if (!ts.isIterationStatement(statement, false)) return ts.visitEachChild(node, visit, context);

        const loop = ts.visitEachChild(statement, visit, context);
        const guard = factory.createUniqueName('faLoop');
        const tick = factory.createExpressionStatement(factory.createCallExpression(
          factory.createIdentifier('__FA_LOOP_TICK'), undefined, [guard, factory.createStringLiteral(placeOf(statement))],
        ));
        const statements = ts.isBlock(loop.statement) ? [tick, ...loop.statement.statements] : [tick, loop.statement];
        let guarded = withBody(loop, factory.createBlock(statements, true));
        // Before the label, so that "continue label" still names the loop.
        for (const label of labels) guarded = factory.updateLabeledStatement(label, label.label, guarded);
        const start = factory.createCallExpression(factory.createIdentifier('__FA_LOOP'), undefined, []);
        return [
          factory.createVariableStatement(undefined, factory.createVariableDeclarationList(
            [factory.createVariableDeclaration(guard, undefined, undefined, start)], ts.NodeFlags.Const,
          )),
          guarded,
        ];
      }
      return ts.visitEachChild(sourceFile, visit, context);
    };
  };
}
