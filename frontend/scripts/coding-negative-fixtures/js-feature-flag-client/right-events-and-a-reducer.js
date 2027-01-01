// Right: a function from state and event to the next state, and the calls that wait listen to events.
const empty = { answer: null, openId: null, nextAt: -1 };
function reduce(state, event) {
  switch (event.type) {
    case 'start': return { ...state, openId: event.id };
    case 'good': return event.id === state.openId ? { answer: event.answer, openId: null, nextAt: event.at } : state;
    case 'bad': return event.id === state.openId ? { ...state, openId: null, nextAt: event.at } : state;
    case 'forget': return empty;
    default: return state;
  }
}
class FlagClient extends EventTarget {
  #options; #state = empty; #local = new Map(); #ids = 0;
  constructor(options) { super(); this.#options = options; }
  #send(event) { this.#state = reduce(this.#state, event); }
  #start() {
    const { load, now, maxAge, retryAfter } = this.#options;
    const id = (this.#ids += 1);
    const startedAt = now();
    this.#send({ type: 'start', id });
    const end = (type, wait, answer) => {
      this.#send({ type, id, answer, at: startedAt + wait });
      this.dispatchEvent(new CustomEvent(`end-${id}`, { detail: answer }));
    };
    load().then((answer) => end('good', maxAge, new Map(Object.entries(answer))), () => end('bad', retryAfter, new Map()));
  }
  async isOn(name, { otherwise = false } = {}) {
    if (this.#local.has(name)) return this.#local.get(name);
    if (this.#state.openId === null && this.#options.now() >= this.#state.nextAt) this.#start();
    let { answer, openId } = this.#state;
    if (answer === null && openId !== null) {
      answer = await new Promise((resolve) => this.addEventListener(`end-${openId}`, (event) => resolve(event.detail), { once: true }));
    }
    return answer?.has(name) ? answer.get(name) : otherwise;
  }
  setLocal(name, value) { this.#local.set(name, value); }
  clearLocal(name) { this.#local.delete(name); }
  forget() { this.#send({ type: 'forget' }); }
}
export default (options) => new FlagClient(options);
