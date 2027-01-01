// Wrong: keeps the local values in a plain object and asks with the in operator.
// Fails: gives otherwise for names such as constructor, when the answer does not have them
// Fails: gives the value for names such as constructor, when the answer has them
// Fails: names such as constructor can have a local value too
function createFlags({ load, maxAge, retryAfter, now }) {
  // The values that a developer has set by hand.
  const local = {};
  // The last answer that arrived. null means that there is none yet.
  let known = null;
  // The last request, also when it has ended. null means that there was none yet.
  let last = null;

  const startRequest = () => {
    const mine = {
      startedAt: now(),
      isOpen: true,
      enoughFor: maxAge,
      // This promise is never rejected. After a failure, it gives a Map without any flag.
      values: load().then(
        (answer) => {
          const values = new Map(Object.entries(answer));
          mine.isOpen = false;
          if (last === mine) known = values; // After forget(), this request is no longer the last one.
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
      if (name in local) return local[name];
      const request = lastRequest();
      const values = known ?? (await request.values);
      return values.get(name) ?? otherwise;
    },

    setLocal(name, value) {
      local[name] = value;
    },

    clearLocal(name) {
      delete local[name];
    },

    forget() {
      known = null;
      last = null;
    },
  };
}

export default createFlags;
