// Wrong: it counts how often it is called and fails every time after the first.
// Fails: all pass with a second right function
// Fails: all pass when each one runs alone
let runs = 0;

export default function writeTests({ test, expect, loadFreePlugs, fakeFetch }) {
  runs += 1;
  test('gives back a list', async () => {
    const api = fakeFetch({ status: 200, body: { stations: [] } });
    expect(await loadFreePlugs('North', { fetch: api })).toEqual([]);
    expect(runs).toBe(1);
  });
}
