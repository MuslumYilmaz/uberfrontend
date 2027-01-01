// Wrong: The answer itself is asked with hasOwnProperty, and a flag with this name takes the place of the method.
// Fails: gives the value for names such as constructor, when the answer has them
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();

  const createCache = () => {
    let result = null;
    let open = null;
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

    return async () => {
      if (open === null && now() >= nextLoadAt) open = refresh();
      return result ?? open;
    };
  };

  let read = createCache();

  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      const answer = await read();
      return answer && answer.hasOwnProperty(name) ? answer[name] : otherwise;
    },
    setLocal(name, value) {
      local.set(name, value);
    },
    clearLocal(name) {
      local.delete(name);
    },
    forget() {
      read = createCache();
    },
  };
}

export default createFlags;
