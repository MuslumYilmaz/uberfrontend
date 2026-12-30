// Wrong: asks for an error text that ends with the status, but the page only says that the status is in it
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

  test('status 500', async () => {
    let text = '';
    await loadFreePlugs('North', { fetch: answering(500, []) }).catch((error) => {
      text = error.message;
    });
    expect(/500$/.test(text)).toBe(true);
  });
}
