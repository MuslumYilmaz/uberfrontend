// Wrong: complete up to level 3; the later methods are still those of the starter.
// Fails: Level 4: combine moves the balance and the activity to the kept wristband
// Fails: Level 4: refuses to combine unknown or equal ids, or two wristbands with a gift waiting between them
// Fails: Level 4: refuses the closed id in every later call, open included
// Fails: Level 4: the kept wristband takes over the waiting gifts that the closed one offered
// Fails: Level 4: the kept wristband takes over the waiting gifts that were offered to the closed one
// Fails: Level 4: waiting gifts move on when the kept wristband is closed as well
// Fails: Level 4: a gift that moved in a combine counts as waiting between its new sender and receiver
// Fails: Level 4: balanceAt answers for an earlier time, after the last call made at that time
// Fails: Level 4: balanceAt leaves out money that was held at that time
// Fails: Level 4: balanceAt counts returned money from 60,000 ms after the offer, whatever call came first
// Fails: Level 4: balanceAt still knows the past of both wristbands after a combine
// Fails: Level 4: a combine does not change the balances before it, gifts included
// Levels 1 to 3 are complete, with totals and a list of waiting gifts, and nothing about the past is kept. Level 4 is
// still the starter's.
const WAIT = 60000;

export default class FestivalLedger {
  wristbands = new Map();
  waiting = [];
  nextGift = 1;

  // Gives the money of every gift that is over back to its sender.
  settle(time) {
    for (const gift of this.waiting) {
      if (time >= gift.offeredAt + WAIT) {
        this.wristbands.get(gift.fromId).balance += gift.amount;
      }
    }
    this.waiting = this.waiting.filter((gift) => time < gift.offeredAt + WAIT);
  }

  open(time, id) {
    if (this.wristbands.has(id)) {
      return false;
    }
    this.wristbands.set(id, { balance: 0, activity: 0 });
    return true;
  }

  add(time, id, amount) {
    const wristband = this.wristbands.get(id);
    if (!wristband) {
      return false;
    }
    wristband.balance += amount;
    wristband.activity += amount;
    return true;
  }

  spend(time, id, amount) {
    this.settle(time);
    const wristband = this.wristbands.get(id);
    if (!wristband || wristband.balance < amount) {
      return false;
    }
    wristband.balance -= amount;
    wristband.activity += amount;
    return true;
  }

  balance(time, id) {
    this.settle(time);
    return this.wristbands.get(id)?.balance ?? null;
  }

  mostActive(time, k) {
    return [...this.wristbands]
      .map(([id, { activity }]) => ({ id, activity }))
      .sort((a, b) => b.activity - a.activity || a.id.localeCompare(b.id))
      .slice(0, k);
  }

  offer(time, fromId, toId, amount) {
    this.settle(time);
    const from = this.wristbands.get(fromId);
    if (!from || !this.wristbands.has(toId) || fromId === toId || from.balance < amount) {
      return null;
    }
    from.balance -= amount;
    const giftId = this.nextGift++;
    this.waiting.push({ giftId, fromId, toId, amount, offeredAt: time });
    return giftId;
  }

  accept(time, id, giftId) {
    this.settle(time);
    const index = this.waiting.findIndex((gift) => gift.giftId === giftId && gift.toId === id);
    if (index === -1) {
      return false;
    }
    const [gift] = this.waiting.splice(index, 1);
    const to = this.wristbands.get(id);
    to.balance += gift.amount;
    to.activity += gift.amount;
    this.wristbands.get(gift.fromId).activity += gift.amount;
    return true;
  }

  combine(time, keptId, closedId) {
    // TODO Level 4: combine two wristbands. Return true, or false when the call is refused.
    throw new Error('Not implemented');
  }

  balanceAt(time, id, at) {
    // TODO Level 4: return the balance at an earlier time, or null when there was none.
    throw new Error('Not implemented');
  }
}
