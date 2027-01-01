// Right: an async generator for each visitor, and every step is one request.
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  const begin = () => {
    const visitor = { last: undefined, open: null, until: 0 };
    visitor.steps = (async function* requests() {
      while (true) {
        const start = now();
        let result;
        try { result = [await load(), maxAge]; } catch { result = [visitor.last, retryAfter]; }
        [visitor.last, visitor.until] = [result[0], start + result[1]];
        visitor.open = null;
        yield visitor.last;
      }
    })();
    return visitor;
  };
  let visitor = begin();
  return {
    async isOn(name, options = {}) {
      const { otherwise = false } = options;
      const value = local.get(name);
      if (typeof value === 'boolean') return value;
      const mine = visitor;
      if (!mine.open && now() >= mine.until) mine.open = mine.steps.next();
      const answer = mine.last ?? (await mine.open)?.value;
      return answer && Object.keys(answer).includes(name) ? answer[name] : otherwise;
    },
    setLocal(name, value) { local.set(name, value); },
    clearLocal(name) { local.delete(name); },
    forget() { visitor = begin(); },
  };
}

export default createFlags;
