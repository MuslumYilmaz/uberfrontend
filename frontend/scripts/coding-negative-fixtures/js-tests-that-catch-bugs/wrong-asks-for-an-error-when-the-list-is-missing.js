// Wrong: asks for an error when a good answer has no list, which is not one of the ten promises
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

  test('no list', async () => {
    await expect(loadFreePlugs('North', { fetch: answering(200, undefined) })).rejects.toThrow();
  });
}
