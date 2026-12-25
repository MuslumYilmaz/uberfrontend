// Wrong: takes the money from the sender only when the gift is accepted, so it can be spent and offered while the gift waits.
// Fails: Level 3: holds the money of a gift until it is accepted, and never returns it after that
// Fails: Level 3: lets nobody spend or offer held money
// Fails: Level 3: refuses an offer with an unknown id, to the same wristband, or above the balance
// Fails: Level 3: a gift that nobody accepts is back 60,000 ms after the offer, whatever call comes first
// Fails: Level 4: refuses to combine unknown or equal ids, or two wristbands with a gift waiting between them
// Fails: Level 4: the kept wristband takes over the waiting gifts that the closed one offered
// Fails: Level 4: the kept wristband takes over the waiting gifts that were offered to the closed one
// Fails: Level 4: waiting gifts move on when the kept wristband is closed as well
// Fails: Level 4: balanceAt leaves out money that was held at that time
// Fails: Level 4: balanceAt counts returned money from 60,000 ms after the offer, whatever call came first
// Fails: Level 4: a combine does not change the balances before it, gifts included
const GIFT_WAITS_MS = 60_000;

// Every change of a balance goes through here, so the history has an entry for each one.
function changeBalance(wristband, time, money) {
  wristband.balance += money;
  wristband.history.push({ time, balance: wristband.balance });
}

export default class FestivalLedger {
  // id -> { id, balance, activity, history, isOpen }. The history is in time order.
  #wristbands = new Map();
  // gift id -> { from, to, amount, returnsAt }. A Map keeps insertion order, so the oldest gift comes first.
  #waiting = new Map();
  #giftCount = 0;

  // Level 1

  open(time, id) {
    if (this.#wristbands.has(id)) {
      return false;
    }
    this.#wristbands.set(id, { id, balance: 0, activity: 0, history: [{ time, balance: 0 }], isOpen: true });
    return true;
  }

  add(time, id, amount) {
    this.#returnGifts(time);
    const wristband = this.#find(id);
    if (wristband === undefined) {
      return false;
    }
    changeBalance(wristband, time, amount);
    wristband.activity += amount;
    return true;
  }

  spend(time, id, amount) {
    this.#returnGifts(time);
    const wristband = this.#find(id);
    if (wristband === undefined || amount > wristband.balance) {
      return false;
    }
    changeBalance(wristband, time, -amount);
    wristband.activity += amount;
    return true;
  }

  balance(time, id) {
    this.#returnGifts(time);
    return this.#find(id)?.balance ?? null;
  }

  // Level 2

  mostActive(time, k) {
    return [...this.#wristbands.values()]
      .filter((wristband) => wristband.isOpen)
      .map(({ id, activity }) => ({ id, activity }))
      .sort((a, b) => b.activity - a.activity || (a.id < b.id ? -1 : 1))
      .slice(0, k);
  }

  // Level 3

  offer(time, fromId, toId, amount) {
    this.#returnGifts(time);
    const from = this.#find(fromId);
    const to = this.#find(toId);
    if (from === undefined || to === undefined || from === to || amount > from.balance) {
      return null;
    }
    this.#giftCount += 1;
    this.#waiting.set(this.#giftCount, { from, to, amount, returnsAt: time + GIFT_WAITS_MS });
    return this.#giftCount;
  }

  accept(time, id, giftId) {
    this.#returnGifts(time);
    const gift = this.#waiting.get(giftId);
    if (gift === undefined || gift.to !== this.#find(id)) {
      return false;
    }
    this.#waiting.delete(giftId);
    changeBalance(gift.from, time, -gift.amount);
    changeBalance(gift.to, time, gift.amount);
    gift.from.activity += gift.amount;
    gift.to.activity += gift.amount;
    return true;
  }

  // Gives the money of every gift whose time is over back to its sender. All gifts wait equally long,
  // so the loop can stop at the first one that is still waiting.
  #returnGifts(time) {
    for (const [giftId, gift] of this.#waiting) {
      if (time < gift.returnsAt) {
        break;
      }
      this.#waiting.delete(giftId);
    }
  }

  // Level 4

  combine(time, keptId, closedId) {
    this.#returnGifts(time);
    const kept = this.#find(keptId);
    const closed = this.#find(closedId);
    if (kept === undefined || closed === undefined || kept === closed) {
      return false;
    }
    const pair = [kept, closed];
    const gifts = [...this.#waiting.values()];
    if (gifts.some((gift) => pair.includes(gift.from) && pair.includes(gift.to))) {
      return false;
    }
    for (const gift of gifts) {
      if (gift.from === closed) {
        gift.from = kept;
      } else if (gift.to === closed) {
        gift.to = kept;
      }
    }
    changeBalance(kept, time, closed.balance);
    kept.activity += closed.activity;
    closed.isOpen = false;
    closed.history.push({ time, balance: null });
    return true;
  }

  balanceAt(time, id, at) {
    this.#returnGifts(time);
    const history = this.#wristbands.get(id)?.history ?? [];
    // Binary search: `low` ends as the number of entries made at or before `at`.
    let low = 0;
    let high = history.length;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      if (history[middle].time <= at) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    return low === 0 ? null : history[low - 1].balance;
  }

  // The wristband with this id, unless it is closed.
  #find(id) {
    const wristband = this.#wristbands.get(id);
    return wristband?.isOpen ? wristband : undefined;
  }
}
