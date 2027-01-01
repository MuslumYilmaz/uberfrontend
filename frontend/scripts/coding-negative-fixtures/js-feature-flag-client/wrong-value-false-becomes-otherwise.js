// Wrong: uses || and so takes a false from the server for a missing flag.
// Fails: otherwise does not replace a false from the server
// Fails: gives the value for names such as constructor, when the answer has them
// Fails: five calls share one request, and each one gets its own flag
// Fails: an old answer still gives its values at once, while one new request is on its way
// Fails: the new answer replaces the whole old answer
// Fails: an answer that took longer than maxAge is still used
// Fails: an older answer stays when a new request fails
// Fails: the server values go on under a local value
// Fails: the next isOn after forget waits for a new request
// Fails: an older answer that arrives last is not kept
// Fails: an older request that fails last starts no pause
// Fails: forget can come several times, also in the same millisecond
function createFlags({ load, maxAge, retryAfter, now }) {
  // The values that a developer has set by hand.
  const local = new Map();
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
      const byHand = local.get(name);
      if (byHand !== undefined) return byHand;
      const request = lastRequest();
      const values = known ?? (await request.values);
      return values.get(name) || otherwise;
    },

    setLocal(name, value) {
      local.set(name, value);
    },

    clearLocal(name) {
      local.delete(name);
    },

    forget() {
      known = null;
      last = null;
    },
  };
}

export default createFlags;
