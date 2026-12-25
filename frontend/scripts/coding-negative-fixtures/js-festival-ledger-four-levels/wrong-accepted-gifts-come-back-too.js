// Wrong: does not cancel the return when a gift is accepted, so sender and receiver both have the money later.
// Fails: Level 3: holds the money of a gift until it is accepted, and never returns it after that
// Fails: Level 3: accepts a gift 59,999 ms after the offer, and refuses it 60,000 ms after
// Fails: Level 4: refuses to combine unknown or equal ids, or two wristbands with a gift waiting between them
// Fails: Level 4: the kept wristband takes over the waiting gifts that the closed one offered
// Fails: Level 4: the kept wristband takes over the waiting gifts that were offered to the closed one
const GIFT_WAITS_MS = 60_000;

// What the movements of a wristband add up to, counting those made at or before `at`.
function balanceOf(wristband, at) {
  let balance = 0;
  for (const move of wristband.moves) {
    if (move.time <= at) {
      balance += move.money;
    }
  }
  return balance;
}

function activityOf(wristband) {
  let activity = 0;
  for (const move of wristband.moves) {
    activity += move.activity;
  }
  return activity;
}

export default class FestivalLedger {
  // id -> { id, openedAt, closedAt, moves }. A closed wristband stays, because balanceAt still asks for it.
  #wristbands = new Map();
  // gift id -> { from, to, amount, refund }, until the gift is accepted.
  #gifts = new Map();
  #giftCount = 0;

  // Level 1

  open(time, id) {
    if (this.#wristbands.has(id)) {
      return false;
    }
    this.#wristbands.set(id, { id, openedAt: time, closedAt: Infinity, moves: [] });
    return true;
  }

  add(time, id, amount) {
    const wristband = this.#find(id);
    if (wristband === undefined) {
      return false;
    }
    wristband.moves.push({ time, money: amount, activity: amount });
    return true;
  }

  spend(time, id, amount) {
    const wristband = this.#find(id);
    if (wristband === undefined || amount > balanceOf(wristband, time)) {
      return false;
    }
    wristband.moves.push({ time, money: -amount, activity: amount });
    return true;
  }

  balance(time, id) {
    const wristband = this.#find(id);
    return wristband === undefined ? null : balanceOf(wristband, time);
  }

  // Level 2

  mostActive(time, k) {
    return [...this.#wristbands.values()]
      .filter((wristband) => wristband.closedAt === Infinity)
      .map((wristband) => ({ id: wristband.id, activity: activityOf(wristband) }))
      .sort((a, b) => b.activity - a.activity || (a.id < b.id ? -1 : 1))
      .slice(0, k);
  }

  // Level 3

  offer(time, fromId, toId, amount) {
    const from = this.#find(fromId);
    const to = this.#find(toId);
    if (from === undefined || to === undefined || from === to || amount > balanceOf(from, time)) {
      return null;
    }
    // The way back is written down now, with the time it counts from. accept cancels it.
    const refund = { time: time + GIFT_WAITS_MS, money: amount, activity: 0 };
    from.moves.push({ time, money: -amount, activity: 0 }, refund);
    this.#giftCount += 1;
    this.#gifts.set(this.#giftCount, { from, to, amount, refund });
    return this.#giftCount;
  }

  accept(time, id, giftId) {
    const gift = this.#gifts.get(giftId);
    if (gift === undefined || gift.to !== this.#find(id) || time >= gift.refund.time) {
      return false;
    }
    this.#gifts.delete(giftId);
    gift.from.moves.push({ time, money: 0, activity: gift.amount });
    gift.to.moves.push({ time, money: gift.amount, activity: gift.amount });
    return true;
  }

  // Level 4

  combine(time, keptId, closedId) {
    const kept = this.#find(keptId);
    const closed = this.#find(closedId);
    if (kept === undefined || closed === undefined || kept === closed) {
      return false;
    }
    const pair = [kept, closed];
    const waiting = [...this.#gifts.values()].filter((gift) => time < gift.refund.time);
    if (waiting.some((gift) => pair.includes(gift.from) && pair.includes(gift.to))) {
      return false;
    }
    kept.moves.push({ time, money: balanceOf(closed, time), activity: activityOf(closed) });
    for (const gift of waiting) {
      if (gift.from === closed) {
        gift.from = kept;
        kept.moves.push(gift.refund);
      } else if (gift.to === closed) {
        gift.to = kept;
      }
    }
    closed.closedAt = time;
    return true;
  }

  balanceAt(time, id, at) {
    const wristband = this.#wristbands.get(id);
    if (wristband === undefined || at < wristband.openedAt || at >= wristband.closedAt) {
      return null;
    }
    return balanceOf(wristband, at);
  }

  // The wristband with this id, unless it is closed.
  #find(id) {
    const wristband = this.#wristbands.get(id);
    return wristband?.closedAt === Infinity ? wristband : undefined;
  }
}
