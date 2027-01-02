// Wrong: gives a local value directly, and not as a promise.
// Fails: two clients share nothing
// Fails: a local value wins over the answer and over otherwise
// Fails: a local value needs no request
// Fails: clearLocal gives one flag back to the server
// Fails: a local value stays after a new answer, a failure and forget
// Fails: the server values go on under a local value
// Fails: names such as constructor can have a local value too
// Fails: setLocal and clearLocal change nothing for a call that waits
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
    isOn(name, { otherwise = false } = {}) {
      const byHand = local.get(name);
      if (byHand !== undefined) return byHand;
      return this.fromServer(name, otherwise);
    },

    async fromServer(name, otherwise) {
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
