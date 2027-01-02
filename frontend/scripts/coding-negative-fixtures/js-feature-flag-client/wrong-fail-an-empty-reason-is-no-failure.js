// Wrong: a failure with an empty reason counts as an answer, so the pause lasts for maxAge
// Fails: load is not called again before the pause is over
function keepFresh({ load, maxAge, retryAfter, now }) {
  let result = null;
  let open = null;
  let nextLoadAt = -Infinity;

  const refresh = async () => {
    const startedAt = now();
    let failure = null;
    try {
      result = await load();
    } catch (reason) {
      failure = reason;
    }
    nextLoadAt = startedAt + (failure ? retryAfter : maxAge);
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
      readAnswer = keepFresh(options);
    },
  };
}

export default createFlags;
