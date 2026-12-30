// Right: one single test checks everything, one promise after the other.
export default function writeTests({ test, expect, fakeFetch, loadFreePlugs }) {
  test('loadFreePlugs keeps its promises', async () => {
    const { signal } = new AbortController();
    const offline = new Error('Offline');
    const stations = [
      { name: 'Zoo', working: true, plugs: 4, inUse: 1 },
      { name: 'Pier', working: true, plugs: 10, inUse: 10 },
      { name: 'Stadium', working: true, plugs: 40, inUse: 15 },
      { name: 'Bakery', working: false, plugs: 2, inUse: 0 },
    ];
    const api = fakeFetch(
      { status: 200, body: { stations } },
      { status: 200, body: { stations: [] } },
      { status: 418, body: { stations } },
      offline,
      { status: 200, body: { stations } },
    );
    const ask = () => loadFreePlugs('A+B', { fetch: api, signal });

    const names = (await ask()).map((entry) => `${entry.name} ${entry.free}`);
    expect(names.join(', ')).toBe('Stadium 25, Zoo 3, Pier 0');
    expect((await ask()).length).toBe(0);
    await expect(ask()).rejects.toThrow('418');
    await expect(ask()).rejects.toBe(offline);
    expect(api.calls).toHaveLength(4);
    expect(api.calls.every((call) => call.url === '/api/stations?district=A%2BB' && call.signal === signal)).toBe(true);
  });
}
