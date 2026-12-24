// Right: keeps an unchanged copy of the whole state for every change.
// Every change makes a new copy of the whole state and keeps the old ones, so the past is a lookup in the list of copies.
const WAIT = 60 * 1000;

export default class FestivalLedger {
  #states = [{ time: -Infinity, wristbands: {}, gifts: [], closedIds: [] }];
  #nextGift = 1;

  #now(time) {
    let state = this.#states[this.#states.length - 1];
    while (state.gifts.length > 0 && state.gifts[0].until <= time) {
      const [gift, ...gifts] = state.gifts;
      state = this.#save({
        ...state,
        time: gift.until,
        gifts,
        wristbands: this.#withChange(state.wristbands, gift.from, gift.amount, 0),
      });
    }
    return state;
  }

  #save(state) {
    this.#states.push(state);
    return state;
  }

  #withChange(wristbands, id, money, activity) {
    const old = wristbands[`#${id}`];
    return { ...wristbands, [`#${id}`]: { id, balance: old.balance + money, activity: old.activity + activity } };
  }

  open(time, id) {
    const state = this.#now(time);
    if (`#${id}` in state.wristbands || state.closedIds.includes(id)) return false;
    this.#save({ ...state, time, wristbands: { ...state.wristbands, [`#${id}`]: { id, balance: 0, activity: 0 } } });
    return true;
  }

  add(time, id, amount) {
    const state = this.#now(time);
    if (!(`#${id}` in state.wristbands)) return false;
    this.#save({ ...state, time, wristbands: this.#withChange(state.wristbands, id, amount, amount) });
    return true;
  }

  spend(time, id, amount) {
    const state = this.#now(time);
    const wristband = state.wristbands[`#${id}`];
    if (!wristband || wristband.balance - amount < 0) return false;
    this.#save({ ...state, time, wristbands: this.#withChange(state.wristbands, id, -amount, amount) });
    return true;
  }

  balance(time, id) {
    return this.#now(time).wristbands[`#${id}`]?.balance ?? null;
  }

  mostActive(time, k) {
    const best = Object.values(this.#now(time).wristbands).map(({ id, activity }) => ({ id, activity }));
    best.sort((a, b) => {
      if (a.activity !== b.activity) return a.activity > b.activity ? -1 : 1;
      return a.id < b.id ? -1 : 1;
    });
    best.length = Math.min(best.length, k);
    return best;
  }

  offer(time, fromId, toId, amount) {
    const state = this.#now(time);
    const from = state.wristbands[`#${fromId}`];
    const to = state.wristbands[`#${toId}`];
    if (!from || !to || from === to || from.balance < amount) return null;
    const giftId = this.#nextGift++;
    this.#save({
      ...state,
      time,
      wristbands: this.#withChange(state.wristbands, fromId, -amount, 0),
      gifts: [...state.gifts, { giftId, from: fromId, to: toId, amount, until: time + WAIT }],
    });
    return giftId;
  }

  accept(time, id, giftId) {
    const state = this.#now(time);
    const gift = state.gifts.find((entry) => entry.giftId === giftId && entry.to === id);
    if (!gift) return false;
    const paid = this.#withChange(state.wristbands, gift.from, 0, gift.amount);
    this.#save({
      ...state,
      time,
      wristbands: this.#withChange(paid, id, gift.amount, gift.amount),
      gifts: state.gifts.filter((entry) => entry !== gift),
    });
    return true;
  }

  combine(time, keptId, closedId) {
    const state = this.#now(time);
    const kept = state.wristbands[`#${keptId}`];
    const closed = state.wristbands[`#${closedId}`];
    if (!kept || !closed || kept === closed) return false;
    const rename = (id) => (id === closedId ? keptId : id);
    const gifts = state.gifts.map((gift) => ({ ...gift, from: rename(gift.from), to: rename(gift.to) }));
    if (gifts.some((gift) => gift.from === gift.to)) return false;
    const { [`#${closedId}`]: _closed, ...others } = this.#withChange(state.wristbands, keptId, closed.balance, closed.activity);
    this.#save({ time, wristbands: others, gifts, closedIds: [...state.closedIds, closedId] });
    return true;
  }

  balanceAt(time, id, at) {
    this.#now(time);
    for (let i = this.#states.length - 1; i >= 0; i--) {
      if (this.#states[i].time <= at) return this.#states[i].wristbands[`#${id}`]?.balance ?? null;
    }
    return null;
  }
}
