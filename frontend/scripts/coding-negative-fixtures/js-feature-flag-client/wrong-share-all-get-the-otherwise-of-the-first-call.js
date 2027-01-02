// Wrong: the shared promise already holds the otherwise of the first call.
// Fails: five calls share one request, and each one gets its own flag
// Fails: every call that waits gets its own otherwise
// Fails: load is not called again before the pause is over
// Fails: the next isOn after forget waits for a new request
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

  const startRequest = (otherwise) => {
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
          return (name) => values.get(name) ?? otherwise;
        },
        () => {
          mine.isOpen = false;
          mine.enoughFor = retryAfter;
          return () => otherwise;
        },
      ),
    };
    return mine;
  };

  const lastRequest = (otherwise) => {
    if (last === null || (!last.isOpen && now() - last.startedAt >= last.enoughFor)) {
      last = startRequest(otherwise);
    }
    return last;
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      const byHand = local.get(name);
      if (byHand !== undefined) return byHand;
      const request = lastRequest(otherwise);
      if (known !== null) return known.get(name) ?? otherwise;
      const look = await request.values;
      return look(name);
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
