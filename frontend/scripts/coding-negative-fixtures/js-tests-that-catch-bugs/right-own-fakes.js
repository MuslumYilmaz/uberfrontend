// Right: it writes its own stand-ins for fetch and does not use fakeFetch.
export default function writeTests({ test, expect, loadFreePlugs }) {
  function api(stations, { ok = true, status = 200 } = {}) {
    const requests = [];
    const fetch = async (url, options) => {
      requests.push([url, options]);
      return { ok, status, json: async () => ({ stations }) };
    };
    return { fetch, requests };
  }
  const works = (name, plugs, inUse) => ({ name, working: true, plugs, inUse });

  test('sends one GET request with the encoded name and the signal', async () => {
    const { fetch, requests } = api([]);
    const { signal } = new AbortController();
    const list = await loadFreePlugs('East/West 100%', { fetch, signal });
    expect(list).toEqual([]);
    expect(requests.length).toBe(1);
    expect(requests[0][0]).toBe('/api/stations?district=East%2FWest%20100%25');
    expect(requests[0][1].signal).toBe(signal);
  });

  test('lists the stations that work, the most free plugs first', async () => {
    const { fetch } = api([works('Harbour', 3, 0), { ...works('Cinema', 30, 0), working: false }, works('Airport', 25, 4), works('School', 2, 2)]);
    expect(await loadFreePlugs('North', { fetch })).toEqual([
      { name: 'Airport', free: 21 },
      { name: 'Harbour', free: 3 },
      { name: 'School', free: 0 },
    ]);
  });

  test('uses the new answer in the second call', async () => {
    const before = api([works('Harbour', 3, 0)]);
    const after = api([works('Harbour', 3, 1)]);
    await loadFreePlugs('North', { fetch: before.fetch });
    expect(await loadFreePlugs('North', { fetch: after.fetch })).toEqual([{ name: 'Harbour', free: 2 }]);
  });

  test('rejects for every status outside 200 to 299', async () => {
    for (const status of [304, 404, 500]) {
      const { fetch, requests } = api([works('Harbour', 3, 0)], { ok: false, status });
      await expect(loadFreePlugs('North', { fetch })).rejects.toThrow(String(status));
      expect(requests.length).toBe(1);
    }
  });

  test('hands on the error of fetch', async () => {
    const lost = new TypeError('Failed to fetch');
    let requests = 0;
    const fetch = () => {
      requests += 1;
      return Promise.reject(lost);
    };
    await expect(loadFreePlugs('North', { fetch })).rejects.toBe(lost);
    expect(requests).toBe(1);
  });
}
