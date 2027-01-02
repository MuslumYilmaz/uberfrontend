// Wrong: a call that comes before the answer sends a request of its own.
// Fails: five calls share one request, and each one gets its own flag
// Fails: a later call waits for the same request, however long it takes
// Fails: two clients share nothing
// Fails: an old answer still gives its values at once, while one new request is on its way
// Fails: every call that waits gets its own otherwise
// Fails: load is not called again before the pause is over
// Fails: an older answer stays when a new request fails
// Fails: setLocal and clearLocal change nothing for a call that waits
// Fails: the next isOn after forget waits for a new request
// Fails: an older answer that arrives last is not kept
// Fails: an older answer that arrives first is not kept either
// Fails: an older answer is not kept, also without a newer request
// Fails: an older request that fails first starts no pause
// Fails: an older request that fails last starts no pause
// Fails: an older request that fails starts no pause, also without a newer request
// Fails: a new request that fails after forget starts its own pause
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
    if (last === null || last.isOpen || now() - last.startedAt >= last.enoughFor) {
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
      known = null;
      last = null;
    },
  };
}

export default createFlags;
