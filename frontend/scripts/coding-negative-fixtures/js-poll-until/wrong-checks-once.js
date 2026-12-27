// Wrong: races one check against the deadline and the abort signal, so it checks once and never again.
// Fails: resolves when check becomes truthy
const abortError = () => new DOMException('Aborted', 'AbortError');

export default async function pollUntil(check, { timeout, signal } = {}) {
  if (signal?.aborted) throw abortError();

  let deadline;
  let onAbort;
  const cancelled = new Promise((_, reject) => {
    if (timeout !== undefined) deadline = setTimeout(() => reject(new Error('Timeout')), timeout);
    onAbort = () => reject(abortError());
    signal?.addEventListener('abort', onAbort);
  });

  try {
    const result = await Promise.race([check(), cancelled]);
    if (!result) throw new Error('Timeout');
    return result;
  } finally {
    clearTimeout(deadline);
    signal?.removeEventListener('abort', onAbort);
  }
}
