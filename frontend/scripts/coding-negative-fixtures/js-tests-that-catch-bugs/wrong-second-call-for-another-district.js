// Wrong: asks for another district in the second call, so nobody sees that old lists come back
// Fails: catch broken promise 4: a second call for the same district gives back the first list
export default function writeTests({ test, expect, fakeFetch, loadFreePlugs }) {
  const st = (name, plugs, inUse, working = true) => ({ name, working, plugs, inUse });
  const ok = (...stations) => ({ status: 200, body: { stations } });

  test('request', async () => {
    const api = fakeFetch(ok());
    const { signal } = new AbortController();
    await loadFreePlugs('a & b', { fetch: api, signal });
    expect(api.calls).toHaveLength(1);
    expect(api.calls[0].url).toBe('/api/stations?district=a%20%26%20b');
    expect(api.calls[0].signal).toBe(signal);
  });

  test('list', async () => {
    const api = fakeFetch(ok(st('A', 2, 0), st('B', 12, 0), st('C', 3, 3), st('D', 9, 0), st('E', 5, 0, false)));
    expect(await loadFreePlugs('North', { fetch: api })).toEqual([
      { name: 'B', free: 12 }, { name: 'D', free: 9 }, { name: 'A', free: 2 }, { name: 'C', free: 0 },
    ]);
  });

  test('two districts', async () => {
    const api = fakeFetch(ok(), ok(st('A', 2, 0)));
    expect(await loadFreePlugs('North', { fetch: api })).toEqual([]);
    expect(await loadFreePlugs('South', { fetch: api })).toEqual([{ name: 'A', free: 2 }]);
  });

  test('status', async () => {
    const api = fakeFetch({ status: 503, body: { stations: [] } });
    await expect(loadFreePlugs('North', { fetch: api })).rejects.toThrow('503');
    expect(api.calls).toHaveLength(1);
  });

  test('lost', async () => {
    const lost = new Error('offline');
    const api = fakeFetch(lost);
    await expect(loadFreePlugs('North', { fetch: api })).rejects.toBe(lost);
    expect(api.calls).toHaveLength(1);
  });
}