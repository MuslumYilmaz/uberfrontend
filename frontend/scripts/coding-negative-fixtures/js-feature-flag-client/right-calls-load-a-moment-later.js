// Right: calls load in a microtask of its own, and uses then in place of await.
const has = (object, name) => Object.prototype.hasOwnProperty.call(object, name);

function createFlags(options) {
  const local = Object.create(null);
  let current = null;

  const begin = (older) => {
    const request = { older, state: 'open', limit: Infinity };
    request.done = Promise.resolve()
      .then(() => {
        request.limit = options.now() + options.maxAge;
        request.retry = options.now() + options.retryAfter;
        return options.load();
      })
      .then(
        (answer) => {
          request.state = 'good';
          request.older = null;
          request.answer = answer;
        },
        () => {
          request.state = 'bad';
          request.limit = request.retry;
        },
      );
    return request;
  };

  const answerOf = (request) => request.answer ?? request.older;

  return {
    isOn(name, { otherwise = false } = {}) {
      if (`flag ${name}` in local) return Promise.resolve(local[`flag ${name}`]);
      if (current === null) current = begin(null);
      else if (current.state !== 'open' && options.now() >= current.limit) current = begin(answerOf(current));
      const request = current;
      const pick = () => {
        const answer = answerOf(request);
        return answer && has(answer, name) ? answer[name] : otherwise;
      };
      if (request.state === 'open' && !answerOf(request)) return request.done.then(pick);
      return Promise.resolve(pick());
    },
    setLocal(name, value) {
      local[`flag ${name}`] = value;
    },
    clearLocal(name) {
      delete local[`flag ${name}`];
    },
    forget() {
      current = null;
    },
  };
}

export default createFlags;
