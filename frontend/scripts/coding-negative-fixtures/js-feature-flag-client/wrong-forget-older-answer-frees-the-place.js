// Wrong: the end of an older request looks like the end of the newer one, so a third request starts.
// Fails: an older answer that arrives first is not kept either
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let known = null;
  let open = null;
  let nextLoadAt = -Infinity;
  let round = 0;

  const startRequest = () => {
    const startedAt = now();
    const myRound = round;
    open = load().then(
      (answer) => {
        const values = new Map(Object.entries(answer));
        open = null;
        if (round === myRound) {
          known = values;
          nextLoadAt = startedAt + maxAge;
        }
        return values;
      },
      () => {
        if (round === myRound) {
          open = null;
          nextLoadAt = startedAt + retryAfter;
        }
        return new Map();
      },
    );
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      if (open === null && now() >= nextLoadAt) startRequest();
      const values = known ?? (await open);
      return values?.get(name) ?? otherwise;
    },

    setLocal(name, value) {
      local.set(name, value);
    },

    clearLocal(name) {
      local.delete(name);
    },

    forget() {
      known = null;
      open = null;
      nextLoadAt = -Infinity;
      round += 1;
    },
  };
}

export default createFlags;
