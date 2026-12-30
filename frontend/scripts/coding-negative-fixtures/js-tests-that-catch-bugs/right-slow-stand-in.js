// Right: its stand-in answers a few milliseconds later and gives back real Response objects.
export default async function writeTests({ test, expect, loadFreePlugs }) {
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
  const cut = new Error('Cable cut');
  const server = (...answers) => {
    const log = [];
    const fetch = async (url, { signal } = {}) => {
      log.push({ url, signal });
      const [status, stations] = answers[Math.min(log.length, answers.length) - 1];
      await wait(3);
      if (status === 0) throw cut;
      return new Response(JSON.stringify({ stations }), { status });
    };
    return { fetch, log };
  };
  const ok = (...rows) => [200, rows.map(([name, plugs, inUse, working = true]) => ({ name, plugs, inUse, working }))];

  await wait(1);
  for (const [title, rows, expected] of [
    ['nothing', [], []],
    ['only broken stations', [['Museum', 5, 0, false]], []],
    ['three stations', [['Museum', 5, 5], ['Forest', 11, 1], ['Beach', 9, 0]], ['Forest 10', 'Beach 9', 'Museum 0']],
  ]) {
    test(title, async () => {
      const { fetch } = server(ok(...rows));
      const list = await loadFreePlugs('North', { fetch });
      expect(list.map(({ name, free }) => `${name} ${free}`)).toEqual(expected);
    });
  }

  test('two calls', async () => {
    const { fetch, log } = server(ok(['Beach', 9, 0]), ok(['Beach', 9, 8]));
    const { signal } = new AbortController();
    await loadFreePlugs('Café & Süd', { fetch, signal });
    expect(await loadFreePlugs('Café & Süd', { fetch })).toEqual([{ name: 'Beach', free: 1 }]);
    const address = '/api/stations?district=Caf%C3%A9%20%26%20S%C3%BCd';
    expect(log.map(({ url }) => url)).toEqual([address, address]);
    expect(log[0].signal).toBe(signal);
  });

  test('failures', async () => {
    for (const [answer, isRight] of [[[500, []], (error) => /500/.test(error.message)], [[0], (error) => error === cut]]) {
      const { fetch, log } = server(answer, ok());
      const error = await loadFreePlugs('North', { fetch }).then(() => null, (reason) => reason);
      expect(isRight(error)).toBe(true);
      expect(log.length).toBe(1);
    }
  });
}
