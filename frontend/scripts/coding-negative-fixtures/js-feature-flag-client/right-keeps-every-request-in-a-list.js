// Right: a list of all requests, and every result is worked out from it. forget only moves a number.
function createFlags({ load, maxAge, retryAfter, now }) {
  const local = [];
  const requests = [];
  let from = 0;
  const localIndex = (name) => local.findIndex(([key]) => key === name);
  return {
    isOn(name, options) {
      const otherwise = options?.otherwise ?? false;
      const at = localIndex(name);
      if (at >= 0) return Promise.resolve(local[at][1]);
      const mine = requests.slice(from);
      const newest = mine.at(-1);
      const pick = (answer) => {
        const found = Object.entries(answer ?? {}).find(([key]) => key === name);
        return found ? found[1] : otherwise;
      };
      const isDue = !newest || (newest.state === 'good' && now() >= newest.start + maxAge) || (newest.state === 'bad' && now() >= newest.start + retryAfter);
      if (isDue) {
        const request = { start: now(), state: 'open', answer: null };
        request.end = load().then((answer) => { request.state = 'good'; request.answer = answer; }).catch(() => { request.state = 'bad'; });
        requests.push(request);
      }
      const good = mine.findLast((request) => request.state === 'good');
      if (good) return Promise.resolve(pick(good.answer));
      const current = requests.at(-1);
      return current.state === 'bad' ? Promise.resolve(otherwise) : current.end.then(() => pick(current.answer));
    },
    setLocal(name, value) {
      const at = localIndex(name);
      if (at >= 0) local[at][1] = value;
      else local.push([name, value]);
    },
    clearLocal(name) {
      const at = localIndex(name);
      if (at >= 0) local.splice(at, 1);
    },
    forget() {
      from = requests.length;
    },
  };
}

export default createFlags;
