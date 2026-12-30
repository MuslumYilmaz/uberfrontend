// Wrong: asks for the word signal in the options also when the caller gives no signal, which the page does not promise
// Fails: all pass with a second right function
export default function writeTests({ test, expect, loadFreePlugs }) {
  const answering = (status, stations, seen = {}) => async (url, options) => {
    seen.options = options;
    return {
      ok: status >= 200 && status <= 299,
      status,
      json: async () => {
        seen.bodyWasRead = true;
        return { stations };
      },
    };
  };

  test('no signal', async () => {
    const seen = {};
    await loadFreePlugs('North', { fetch: answering(200, [], seen) });
    expect('signal' in seen.options).toBe(true);
  });
}
