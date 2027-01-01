// Wrong: asks with the in operator, which also finds names such as constructor.
// Fails: gives otherwise for names such as constructor, when the answer does not have them
// Fails: names such as constructor can have a local value too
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
    } catch {
      nextLoadAt = startedAt + retryAfter;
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
      const answer = await readAnswer();
      const isKnown = answer !== null && name in answer;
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
