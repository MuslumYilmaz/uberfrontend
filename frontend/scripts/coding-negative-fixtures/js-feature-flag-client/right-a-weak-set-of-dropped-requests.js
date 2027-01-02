// Right: plain promises, and a WeakSet of the requests that forget has dropped.
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map(), dropped = new WeakSet();
  let known = null, open = null, nextAt = 0;
  const ask = () => {
    const began = now();
    const box = {};
    box.result = load().then((answer) => [answer, maxAge], () => [null, retryAfter]).then(([answer, wait]) => {
      if (!dropped.has(box)) { known = answer ?? known; nextAt = began + wait; open = null; }
      return answer;
    });
    return box;
  };
  const valueOf = (answer, name, otherwise) => {
    for (const key in answer) if (key === name) return answer[key];
    return otherwise;
  };
  return {
    isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return Promise.resolve(local.get(name));
      if (!open && now() >= nextAt) open = ask();
      if (known || !open) return Promise.resolve(valueOf(known, name, otherwise));
      return open.result.then((answer) => valueOf(answer, name, otherwise));
    },
    setLocal: (name, value) => { local.set(name, value); },
    clearLocal: (name) => { local.delete(name); },
    forget() { if (open) dropped.add(open); known = open = null; nextAt = 0; },
  };
}

export default createFlags;
