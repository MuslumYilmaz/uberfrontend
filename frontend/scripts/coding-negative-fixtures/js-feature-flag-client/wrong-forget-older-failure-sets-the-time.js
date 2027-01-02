// Wrong: an older request that fails still says when the next request can start.
// Fails: an older request that fails last starts no pause
// Fails: an older request that fails starts no pause, also without a newer request
// Fails: a new request that fails after forget starts its own pause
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
        if (round === myRound) {
          known = values;
          open = null;
          nextLoadAt = startedAt + maxAge;
        }
        return values;
      },
      () => {
        if (round === myRound) open = null;
        nextLoadAt = startedAt + retryAfter;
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
