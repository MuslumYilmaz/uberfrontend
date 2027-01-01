// Wrong: asks if there is a start time, and 0 looks like none.
// Fails: gives otherwise for a flag that is not in the answer
// Fails: five calls share one request, and each one gets its own flag
// Fails: a later call waits for the same request, however long it takes
// Fails: a fresh answer is used for all flags, without a new request
// Fails: two clients share nothing
// Fails: an answer is fresh before maxAge, and old at exactly maxAge
// Fails: every call that waits gets its own otherwise
// Fails: load is not called again before the pause is over
// Fails: the pause can be longer than maxAge
// Fails: clearLocal gives one flag back to the server
// Fails: setLocal and clearLocal change nothing for a call that waits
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
    if (!last?.startedAt || (!last.isOpen && now() - last.startedAt >= last.enoughFor)) {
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
