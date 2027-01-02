// Wrong: all clients share one count of the calls of forget
// Fails: two clients share nothing
let generation = 0;

function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let known = null;
  let last = null;

  const startRequest = () => {
    const born = generation;
    const mine = {
      startedAt: now(),
      isOpen: true,
      enoughFor: maxAge,
      values: load().then(
        (answer) => {
          const values = new Map(Object.entries(answer));
          mine.isOpen = false;
          if (born === generation) known = values;
          return values;
        },
        () => {
          mine.isOpen = false;
          mine.enoughFor = retryAfter;
          return new Map();
        },
      ),
    };
    return mine;
  };

  const lastRequest = () => {
    if (last === null || (!last.isOpen && now() - last.startedAt >= last.enoughFor)) {
      last = startRequest();
    }
    return last;
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      const byHand = local.get(name);
      if (byHand !== undefined) return byHand;
      const request = lastRequest();
      const values = known ?? (await request.values);
      return values.get(name) ?? otherwise;
    },

    setLocal(name, value) {
      local.set(name, value);
    },

    clearLocal(name) {
      local.delete(name);
    },

    forget() {
      generation += 1;
      known = null;
      last = null;
    },
  };
}

export default createFlags;
