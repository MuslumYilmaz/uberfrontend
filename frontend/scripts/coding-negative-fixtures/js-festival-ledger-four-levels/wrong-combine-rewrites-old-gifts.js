// Wrong: writes the kept wristband into the records of the gifts of the closed one, so the earlier balances of both change.
// Fails: Level 4: balanceAt counts returned money from 60,000 ms after the offer, whatever call came first
// Fails: Level 4: a combine does not change the balances before it, gifts included
// Movements hold what was added and spent, gifts are records of their own. combine writes the kept wristband into the
// records of the closed one, so their earlier balances change with them.
const WAIT = 60_000;

export default class FestivalLedger {
  wristbands = new Map();
  gifts = [];

  find(id) {
    const wristband = this.wristbands.get(id);
    return wristband && wristband.closedAt === null ? wristband : null;
  }

  total(wristband, at) {
    let total = 0;
    for (const move of wristband.moves) {
      if (move.time <= at) total += move.money;
    }
    for (const gift of this.gifts) {
      const isGone = gift.acceptedAt !== null || at < gift.offeredAt + WAIT;
      if (gift.from === wristband && gift.offeredAt <= at && isGone) total -= gift.amount;
      if (gift.to === wristband && gift.acceptedAt !== null && gift.acceptedAt <= at) total += gift.amount;
    }
    return total;
  }

  isWaiting(gift, time) {
    return gift.acceptedAt === null && time < gift.offeredAt + WAIT;
  }

  open(time, id) {
    if (this.wristbands.has(id)) return false;
    this.wristbands.set(id, { id, openedAt: time, closedAt: null, activity: 0, moves: [] });
    return true;
  }

  add(time, id, amount) {
    const wristband = this.find(id);
    if (!wristband) return false;
    wristband.moves.push({ time, money: amount });
    wristband.activity += amount;
    return true;
  }

  spend(time, id, amount) {
    const wristband = this.find(id);
    if (!wristband || this.total(wristband, time) < amount) return false;
    wristband.moves.push({ time, money: -amount });
    wristband.activity += amount;
    return true;
  }

  balance(time, id) {
    const wristband = this.find(id);
    return wristband ? this.total(wristband, time) : null;
  }

  mostActive(time, k) {
    return [...this.wristbands.values()]
      .filter((wristband) => wristband.closedAt === null)
      .map(({ id, activity }) => ({ id, activity }))
      .sort((a, b) => b.activity - a.activity || a.id.localeCompare(b.id))
      .slice(0, k);
  }

  offer(time, fromId, toId, amount) {
    const from = this.find(fromId);
    const to = this.find(toId);
    if (!from || !to || from === to || this.total(from, time) < amount) return null;
    this.gifts.push({ from, to, amount, offeredAt: time, acceptedAt: null });
    return this.gifts.length;
  }

  accept(time, id, giftId) {
    const gift = this.gifts[giftId - 1];
    if (!gift || !this.isWaiting(gift, time) || gift.to !== this.find(id)) return false;
    gift.acceptedAt = time;
    gift.from.activity += gift.amount;
    gift.to.activity += gift.amount;
    return true;
  }

  combine(time, keptId, closedId) {
    const kept = this.find(keptId);
    const closed = this.find(closedId);
    if (!kept || !closed || kept === closed) return false;
    const isBetween = (gift) => (gift.from === kept && gift.to === closed) || (gift.from === closed && gift.to === kept);
    if (this.gifts.some((gift) => this.isWaiting(gift, time) && isBetween(gift))) return false;
    kept.moves.push({ time, money: closed.moves.reduce((sum, move) => sum + move.money, 0) });
    kept.activity += closed.activity;
    for (const gift of this.gifts) {
      if (gift.from === closed) gift.from = kept;
      if (gift.to === closed) gift.to = kept;
    }
    closed.closedAt = time;
    return true;
  }

  balanceAt(time, id, at) {
    const wristband = this.wristbands.get(id);
    if (!wristband || at < wristband.openedAt || (wristband.closedAt !== null && at >= wristband.closedAt)) return null;
    return this.total(wristband, at);
  }
}
