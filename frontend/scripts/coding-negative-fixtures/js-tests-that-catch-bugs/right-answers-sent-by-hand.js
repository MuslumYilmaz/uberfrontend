// Right: its stand-in holds each answer back until the test sends it, so a second request never ends.
export default function writeTests({ test, expect, loadFreePlugs }) {
  const post = () => {
    const open = [];
    const fetch = (url, options = {}) => new Promise((resolve, reject) => {
      options.signal?.addEventListener('abort', () => reject(options.signal.reason));
      const send = (status, stations) => resolve({ ok: status >= 200 && status < 300, status, json: () => Promise.resolve({ stations }) });
      open.push({ url, send, reject });
    });
    return { fetch, open };
  };
  const place = (name, free, working = true) => ({ name, working, plugs: free + 7, inUse: 7 });

  test('one good answer', async () => {
    const { fetch, open } = post();
    const promise = loadFreePlugs('Lake?=1', { fetch });
    expect(open.map(({ url }) => url)).toEqual(['/api/stations?district=Lake%3F%3D1']);
    open[0].send(200, [place('Depot', 8), place('Castle', 0), place('Museum', 60, false), place('Market', 31)]);
    expect(await promise).toEqual([{ name: 'Market', free: 31 }, { name: 'Depot', free: 8 }, { name: 'Castle', free: 0 }]);
  });

  test('only a broken station', async () => {
    const { fetch, open } = post();
    const promise = loadFreePlugs('North', { fetch });
    open[0].send(200, [place('Museum', 5, false)]);
    await expect(promise).resolves.toEqual([]);
  });

  test('two calls for one district at the same time', async () => {
    const { fetch, open } = post();
    const lists = Promise.all([loadFreePlugs('North', { fetch }), loadFreePlugs('North', { fetch })]);
    open[1].send(201, [place('Harbour', 2)]);
    open[0].send(200, [place('Airport', 4)]);
    expect((await lists).map(([first]) => first.name)).toEqual(['Airport', 'Harbour']);
  });

  test('an abort while the request is on its way', async () => {
    const { fetch } = post();
    const controller = new AbortController();
    const promise = loadFreePlugs('North', { fetch, signal: controller.signal });
    controller.abort(new Error('Page closed'));
    await expect(promise).rejects.toThrow('Page closed');
  });

  for (const status of [301, 400, 404, 429, 500, 502]) {
    test(`status ${status}`, async () => {
      const { fetch, open } = post();
      const promise = loadFreePlugs('North', { fetch });
      open[0].send(status, []);
      await expect(promise).rejects.toThrow(String(status));
      expect(open).toHaveLength(1);
    });
  }

  test('no connection', async () => {
    const { fetch, open } = post();
    const promise = loadFreePlugs('North', { fetch });
    const error = new TypeError('Load failed');
    open[0].reject(error);
    await expect(promise).rejects.toBe(error);
    expect(open).toHaveLength(1);
  });
}
