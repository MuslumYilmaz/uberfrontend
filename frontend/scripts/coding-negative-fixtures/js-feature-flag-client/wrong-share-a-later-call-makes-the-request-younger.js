// Wrong: The age counts from the last call that joined the request.
// Fails: a later call waits for the same request, however long it takes
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  const emptySession = () => ({ answer: null, pending: null, askedAt: null, wait: 0 });
  let session = emptySession();

  const ask = (s) => {
    s.askedAt = now(); // Wrong: this also moves when a request is already on its way.
    if (s.pending) return s.pending;
    s.pending = load().then(
      (answer) => {
        s.answer = new Map(Object.entries(answer));
        s.wait = maxAge;
        s.pending = null;
        return s.answer;
      },
      () => {
        s.wait = retryAfter;
        s.pending = null;
        return new Map();
      },
    );
    return s.pending;
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      const s = session;
      let request = null;
      if (s.pending || s.askedAt === null || now() - s.askedAt >= s.wait) request = ask(s);
      const values = s.answer ?? (request ? await request : null);
      return values?.get(name) ?? otherwise;
    },
    setLocal(name, value) {
      local.set(name, value);
    },
    clearLocal(name) {
      local.delete(name);
    },
    forget() {
      session = emptySession();
    },
  };
}

export default createFlags;
