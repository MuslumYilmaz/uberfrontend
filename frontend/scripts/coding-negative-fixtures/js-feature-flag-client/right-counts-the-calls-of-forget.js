// Right: plain variables, and a number that goes up with every forget.
function createFlags({ load, maxAge, retryAfter, now }) {
  const byHand = new Map();
  let answer;
  let open;
  let freshUntil = 0;
  let visitor = 0;

  async function ask() {
    const askedFor = visitor;
    const start = now();
    let next = answer;
    let pause = maxAge;
    try {
      next = await load();
    } catch {
      pause = retryAfter;
    }
    if (askedFor === visitor) {
      answer = next;
      freshUntil = start + pause;
      open = undefined;
    }
    return next;
  }

  async function isOn(name, options = {}) {
    const { otherwise = false } = options;
    if (byHand.has(name)) return byHand.get(name);
    if (!open && now() >= freshUntil) open = ask();
    const flags = answer === undefined ? await open : answer;
    return flags !== undefined && Object.keys(flags).includes(name) ? flags[name] : otherwise;
  }

  return {
    isOn,
    setLocal: (name, value) => void byHand.set(name, value),
    clearLocal: (name) => void byHand.delete(name),
    forget: () => {
      visitor += 1;
      answer = undefined;
      open = undefined;
      freshUntil = 0;
    },
  };
}

export default createFlags;
