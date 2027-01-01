// Wrong: all clients share one number for their requests, so one client drops the answer of another
// Fails: two clients share nothing
// Numbers the requests, so that a late answer cannot replace a newer one.
let newestRequest = 0;

function createFlags({ load, maxAge, retryAfter, now }) {
  const local = new Map();
  let answer = null;
  let loadedAt = 0;
  let pauseUntil = -Infinity;
  let open = null;

  const start = () => {
    newestRequest += 1;
    const number = newestRequest;
    const startedAt = now();
    const mine = {};
    mine.values = load().then(
      (result) => {
        const values = new Map(Object.entries(result));
        if (open === mine) {
          open = null;
          if (number === newestRequest) {
            answer = values;
            loadedAt = startedAt;
          }
        }
        return values;
      },
      () => {
        if (open === mine) {
          open = null;
          pauseUntil = startedAt + retryAfter;
        }
        return new Map();
      },
    );
    return mine;
  };

  return {
    async isOn(name, { otherwise = false } = {}) {
      const byHand = local.get(name);
      if (byHand !== undefined) return byHand;
      const isOld = answer === null || now() - loadedAt >= maxAge;
      if (isOld && open === null && now() >= pauseUntil) open = start();
      const values = answer ?? (open ? await open.values : new Map());
      return values.get(name) ?? otherwise;
    },
    setLocal(name, value) {
      local.set(name, value);
    },
    clearLocal(name) {
      local.delete(name);
    },
    forget() {
      answer = null;
      open = null;
      pauseUntil = -Infinity;
    },
  };
}

export default createFlags;
