// Wrong: remembers a request and an answer for each name, so every flag has a request of its own.
// Fails: gives the value from the answer
// Fails: otherwise does not replace a false from the server
// Fails: gives otherwise for names such as constructor, when the answer does not have them
// Fails: gives the value for names such as constructor, when the answer has them
// Fails: five calls share one request, and each one gets its own flag
// Fails: a later call waits for the same request, however long it takes
// Fails: a fresh answer is used for all flags, without a new request
// Fails: two clients share nothing
// Fails: an answer is fresh before maxAge, and old at exactly maxAge
// Fails: an old answer still gives its values at once, while one new request is on its way
// Fails: the new answer replaces the whole old answer
// Fails: every call that waits gets its own otherwise
// Fails: load is not called again before the pause is over
// Fails: an older answer stays when a new request fails
// Fails: every failure starts a new pause, and a good answer ends it
// Fails: the pause can be longer than maxAge
// Fails: clearLocal gives one flag back to the server
// Fails: the server values go on under a local value
// Fails: names such as constructor can have a local value too
// Fails: the next isOn after forget waits for a new request
// Fails: an older answer that arrives last is not kept
// Fails: an older request that fails first starts no pause
// Fails: an older request that fails last starts no pause
// Fails: an older request that fails starts no pause, also without a newer request
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let records = new Map();

  const startRequest = (name, known) => {
    const mine = { startedAt: now(), isOpen: true, enoughFor: maxAge, known };
    mine.answer = load().then(
      (answer) => {
        mine.isOpen = false;
        mine.known = answer;
        return answer;
      },
      () => {
        mine.isOpen = false;
        mine.enoughFor = retryAfter;
        return known ?? {};
      },
    );
    records.set(name, mine);
    return mine;
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      let record = records.get(name);
      if (!record || (!record.isOpen && now() - record.startedAt >= record.enoughFor)) {
        record = startRequest(name, record?.known ?? null);
      }
      const answer = record.known ?? (await record.answer);
      return Object.prototype.hasOwnProperty.call(answer, name) ? answer[name] : otherwise;
    },

    setLocal(name, value) {
      local.set(name, value);
    },

    clearLocal(name) {
      local.delete(name);
    },

    forget() {
      records = new Map();
    },
  };
}

export default createFlags;
