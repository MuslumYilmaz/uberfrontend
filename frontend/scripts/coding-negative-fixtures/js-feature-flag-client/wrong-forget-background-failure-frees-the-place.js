// Wrong: the failure of a request from the background looks like the failure of the newer one.
// Fails: an older request that fails first starts no pause
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let known = null;
  let open = null;
  let nextLoadAt = -Infinity;
  let round = 0;

  const startRequest = () => {
    const startedAt = now();
    const myRound = round;
    const myKnown = known;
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
        if (round === myRound || myKnown !== null) open = null;
        if (round === myRound) nextLoadAt = startedAt + retryAfter;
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
