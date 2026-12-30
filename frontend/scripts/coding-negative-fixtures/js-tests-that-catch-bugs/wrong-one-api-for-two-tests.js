// Wrong: two tests share one fake and count its requests, so the second one needs the first one.
// Fails: all pass when each one runs alone
export default function writeTests({ test, expect, fakeFetch, loadFreePlugs }) {
  // Each test writes down only what matters for its promise. The helpers fill in the rest.
  const station = (changes) => ({ name: 'Old Mill', working: true, plugs: 6, inUse: 4, ...changes });
  const answer = (...stations) => ({ status: 200, body: { stations } });

  test('asks for the district with its name encoded', async () => {
    const api = fakeFetch(answer(station()));
    await loadFreePlugs('Port & Quay', { fetch: api });
    expect(api.calls[0].url).toBe('/api/stations?district=Port%20%26%20Quay');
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

  test('asks again, one time, at every call', async () => {
    const api = fakeFetch(answer(station({ inUse: 1 })), answer(station({ inUse: 2 })));
    expect(await loadFreePlugs('North', { fetch: api })).toEqual([{ name: 'Old Mill', free: 5 }]);
    expect(await loadFreePlugs('North', { fetch: api })).toEqual([{ name: 'Old Mill', free: 4 }]);
    expect(api.calls).toHaveLength(2);
  });

  test('leaves out a station that does not work', async () => {
    const api = fakeFetch(answer(station({ name: 'Library', working: false }), station()));
    expect(await loadFreePlugs('North', { fetch: api })).toEqual([{ name: 'Old Mill', free: 2 }]);
  });

  test('keeps a station without a free plug', async () => {
    const api = fakeFetch(answer(station({ plugs: 4, inUse: 4 })));
    expect(await loadFreePlugs('North', { fetch: api })).toEqual([{ name: 'Old Mill', free: 0 }]);
  });

  test('puts the station with the most free plugs first', async () => {
    const free = (name, plugs) => station({ name, plugs, inUse: 0 });
    const api = fakeFetch(answer(free('Library', 9), free('Old Mill', 2), free('Town Hall', 12)));
    expect(await loadFreePlugs('North', { fetch: api })).toEqual([
      { name: 'Town Hall', free: 12 },
      { name: 'Library', free: 9 },
      { name: 'Old Mill', free: 2 },
    ]);
  });

  test('gives back an empty list when no station works', async () => {
    const api = fakeFetch(answer(station({ working: false })));
    expect(await loadFreePlugs('North', { fetch: api })).toEqual([]);
  });

  test('rejects with the status when the server answers with an error', async () => {
    const api = fakeFetch({ status: 503, body: { stations: [station()] } });
    await expect(loadFreePlugs('North', { fetch: api })).rejects.toThrow('503');
  });

  test('rejects with the error of fetch when there is no connection', async () => {
    const lost = new Error('No connection');
    await expect(loadFreePlugs('North', { fetch: fakeFetch(lost) })).rejects.toBe(lost);
  });

  const shared = fakeFetch(answer());

  test('sends one request', async () => {
    await loadFreePlugs('North', { fetch: shared });
    expect(shared.calls).toHaveLength(1);
  });

  test('sends one more request', async () => {
    await loadFreePlugs('North', { fetch: shared });
    expect(shared.calls).toHaveLength(2);
  });
}
