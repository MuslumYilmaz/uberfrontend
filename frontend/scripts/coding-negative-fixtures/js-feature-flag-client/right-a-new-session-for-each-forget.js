// Right: everything from the server stands in a session object, and forget makes a new one.
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = [];
  const newSession = () => ({ flags: [], hasAnswer: false, isBusy: false, calledAt: null, rest: 0, done: null });
  let session = newSession();

  async function refresh(own) {
    own.isBusy = true;
    own.calledAt = now();
    try {
      own.flags = Object.entries(await load());
      own.hasAnswer = true;
      own.rest = maxAge;
    } catch {
      own.rest = retryAfter;
    } finally {
      own.isBusy = false;
    }
  }

  const valueIn = (list, name) => list.find(([key]) => key === name);

  return {
    async isOn(name, { otherwise = false } = {}) {
      const byHand = valueIn(local, name);
      if (byHand) return byHand[1];
      const own = session;
      if (!own.isBusy && (own.calledAt === null || now() - own.calledAt >= own.rest)) own.done = refresh(own);
      const flags = own.flags;
      if (own.hasAnswer) return (valueIn(flags, name) ?? [name, otherwise])[1];
      if (own.isBusy) await own.done;
      return (valueIn(own.flags, name) ?? [name, otherwise])[1];
    },

    setLocal(name, value) {
      this.clearLocal(name);
      local.push([name, value]);
    },

    clearLocal(name) {
      const index = local.findIndex(([key]) => key === name);
      if (index !== -1) local.splice(index, 1);
    },

    forget() {
      session = newSession();
    },
  };
}

export default createFlags;
