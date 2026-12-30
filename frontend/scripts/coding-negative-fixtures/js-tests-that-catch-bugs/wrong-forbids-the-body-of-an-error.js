// Wrong: does not allow that the function reads the body of an answer with an error status, which the page leaves open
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
    const seen = {};
    await expect(loadFreePlugs('North', { fetch: answering(500, [], seen) })).rejects.toThrow('500');
    expect(seen.bodyWasRead).toBe(undefined);
  });
}
