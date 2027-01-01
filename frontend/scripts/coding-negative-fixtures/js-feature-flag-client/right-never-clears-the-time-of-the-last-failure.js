// Right: the last failure has a time of its own, and a good answer does not clear it.
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let server = { answer: null, answerStart: null, failedStart: null, open: null };
  async function request(mine) {
    const start = now();
    try {
      const answer = await load();
      mine.answer = answer;
      mine.answerStart = start;
      return answer;
    } catch {
      mine.failedStart = start;
      return {};
    } finally {
      mine.open = null;
    }
  }
  return {
    async isOn(name, { otherwise = false } = {}) {
      if (local.has(name)) return local.get(name);
      const mine = server;
      const isFresh = mine.answer !== null && now() < mine.answerStart + maxAge;
      const inPause = mine.failedStart !== null && now() < mine.failedStart + retryAfter;
      if (!mine.open && !isFresh && !inPause) mine.open = request(mine);
      const answer = mine.answer ?? (await mine.open) ?? {};
      return Object.hasOwn(answer, name) ? answer[name] : otherwise;
    },
    setLocal: (name, value) => void local.set(name, value),
    clearLocal: (name) => void local.delete(name),
    forget() {
      server = { answer: null, answerStart: null, failedStart: null, open: null };
    },
  };
}

export default createFlags;
