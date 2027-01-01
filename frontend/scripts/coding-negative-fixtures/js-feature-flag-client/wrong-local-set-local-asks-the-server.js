// Wrong: setLocal starts a request when the answer is old.
// Fails: a local value needs no request
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  const emptySession = () => ({ answer: null, pending: null, nextAt: -Infinity });
  let session = emptySession();

  const refreshIfDue = (s) => {
    if (s.pending !== null || now() < s.nextAt) return;
    const startedAt = now();
    s.pending = load().then(
      (answer) => {
        s.answer = new Map(Object.entries(answer));
        s.nextAt = startedAt + maxAge;
        s.pending = null;
        return s.answer;
      },
      () => {
        s.nextAt = startedAt + retryAfter;
        s.pending = null;
        return new Map();
      },
    );
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      const s = session;
      refreshIfDue(s);
      const values = s.answer ?? (s.pending ? await s.pending : null);
      return values?.get(name) ?? otherwise;
    },
    setLocal(name, value) {
      local.set(name, value);
      if (session.answer !== null) refreshIfDue(session); // Wrong: only isOn may call load.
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
