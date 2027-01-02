// Wrong: only isOn handles the error, so nobody does it when an old answer is used.
// Fails: only isOn calls load, and nothing happens by itself
// Fails: an older answer stays when a new request fails
// Fails: every failure starts a new pause, and a good answer ends it
// Fails: the pause can be longer than maxAge
// Fails: a request that fails in the background is no error for the program
// Fails: a local value stays after a new answer, a failure and forget
// Fails: an older request that fails first starts no pause
// Fails: an older request that fails last starts no pause
// Fails: an older request that fails starts no pause, also without a newer request
// Fails: a new request that fails after forget starts its own pause
// Keeps the last result of any async function. This part knows nothing about flags.
// The function that comes back gives the result, or null when there is none.
function keepFresh({ load, maxAge, retryAfter, now }) {
  let result = null;
  let open = null; // the promise of the request that is on its way
  let nextLoadAt = -Infinity;

  const refresh = async () => {
    const startedAt = now();
    try {
      result = await load();
      nextLoadAt = startedAt + maxAge;
    } catch (error) {
      nextLoadAt = startedAt + retryAfter;
      open = null;
      throw error;
    }
    open = null;
    return result;
  };

  return async function read() {
    if (open === null && now() >= nextLoadAt) open = refresh();
    return result ?? open;
  };
}

function createFlags(options) {
  let readAnswer = keepFresh(options);
  const local = new Map();

  return {
    async isOn(name, { otherwise = false } = {}) {
      const byHand = local.get(name);
      if (byHand !== undefined) return byHand;
      const answer = await readAnswer().catch(() => null);
      const isKnown = answer !== null && Object.prototype.hasOwnProperty.call(answer, name);
      return isKnown ? answer[name] : otherwise;
    },

    setLocal(name, value) {
      local.set(name, value);
    },

    clearLocal(name) {
      local.delete(name);
    },

    forget() {
      // An older request still writes into its own variables, but nobody reads them any more.
      readAnswer = keepFresh(options);
    },
  };
}

export default createFlags;
