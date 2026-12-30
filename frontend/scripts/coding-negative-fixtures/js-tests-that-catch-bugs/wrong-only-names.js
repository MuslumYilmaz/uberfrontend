// Wrong: it compares only the names, so nobody checks the numbers of free plugs.
// Fails: catch broken promise 5: free counts the plugs in use too
export default function writeTests({ test, expect, fakeFetch, loadFreePlugs }) {
  const station = (changes) => ({ name: 'Old Mill', working: true, plugs: 6, inUse: 4, ...changes });
  const answer = (...stations) => ({ status: 200, body: { stations } });
  const names = async (api) => (await loadFreePlugs('Port & Quay', { fetch: api })).map(({ name }) => name);

  test('lists the stations that work', async () => {
    const api = fakeFetch(answer(station({ name: 'Library', working: false }), station({ inUse: 6 })));
    expect(await names(api)).toEqual(['Old Mill']);
    expect(api.calls).toEqual([{ url: '/api/stations?district=Port%20%26%20Quay' }]);
  });

  test('sorts them', async () => {
    const api = fakeFetch(answer(station({ name: 'Library', plugs: 13 }), station(), station({ name: 'Town Hall', plugs: 16 })));
    expect(await names(api)).toEqual(['Town Hall', 'Library', 'Old Mill']);
  });

  test('uses the new answer', async () => {
    const api = fakeFetch(answer(station()), answer());
    expect(await names(api)).toEqual(['Old Mill']);
    expect(await names(api)).toEqual([]);
  });
  test('passes the same signal to fetch', async () => {
    const api = fakeFetch(answer(station()));
    const { signal } = new AbortController();
    await loadFreePlugs('North', { fetch: api, signal });
    expect(api.calls[0].signal).toBe(signal);
  });

  test('sends no second request after an error status', async () => {
    const api = fakeFetch({ status: 503, body: {} }, answer(station()));
    await expect(loadFreePlugs('North', { fetch: api })).rejects.toThrow('503');
    expect(api.calls).toHaveLength(1);
  });

  test('sends no second request after a lost connection', async () => {
    const api = fakeFetch(new Error('No connection'), answer(station()));
    await expect(loadFreePlugs('North', { fetch: api })).rejects.toThrow();
    expect(api.calls).toHaveLength(1);
  });

  test('rejects with the status when the server answers with an error', async () => {
    const api = fakeFetch({ status: 503, body: { stations: [station()] } });
    await expect(loadFreePlugs('North', { fetch: api })).rejects.toThrow('503');
  });

  test('rejects with the error of fetch when there is no connection', async () => {
    const lost = new Error('No connection');
    await expect(loadFreePlugs('North', { fetch: fakeFetch(lost) })).rejects.toBe(lost);
  });
}
