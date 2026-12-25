// Wrong: a closed wristband points to the one it went into, and only one such step is followed.
// Fails: Level 4: combine moves the balance and the activity to the kept wristband
// Fails: Level 4: waiting gifts move on when the kept wristband is closed as well
// Fails: Level 4: balanceAt still knows the past of both wristbands after a combine
// A closed wristband points to the one it went into, and the pointer is followed one step only.
const HOLD = 60000;

export default class FestivalLedger {
  wristbands = new Map();
  gifts = [];

  // Which wristband held the money of `id` at time `at`.
  ownerAt(id, at) {
    const wristband = this.wristbands.get(id);
    if (wristband && wristband.closedAt !== null && wristband.closedAt <= at) {
      return wristband.wentInto;
    }
    return id;
  }

  isOpen(id) {
    const wristband = this.wristbands.get(id);
    return wristband !== undefined && wristband.closedAt === null;
  }

  total(id, at) {
    let total = 0;
    for (const [other, wristband] of this.wristbands) {
      if (this.ownerAt(other, at) !== id) continue;
      for (const { time, money } of wristband.moves) {
        if (time <= at) total += money;
      }
    }
    for (const gift of this.gifts) {
      if (gift.madeAt > at) continue;
      const gone = gift.acceptedAt !== null || at < gift.madeAt + HOLD;
      if (gone && this.ownerAt(gift.fromId, at) === id) total -= gift.amount;
      if (gift.acceptedAt !== null && gift.acceptedAt <= at && this.ownerAt(gift.toId, at) === id) total += gift.amount;
    }
    return total;
  }

  open(time, id) {
    if (this.wristbands.has(id)) return false;
    this.wristbands.set(id, { openedAt: time, closedAt: null, wentInto: null, moves: [] });
    return true;
  }

  add(time, id, amount) {
    if (!this.isOpen(id)) return false;
    this.wristbands.get(id).moves.push({ time, money: amount });
    return true;
  }

  spend(time, id, amount) {
    if (!this.isOpen(id) || this.total(id, time) < amount) return false;
    this.wristbands.get(id).moves.push({ time, money: -amount });
    return true;
  }

  balance(time, id) {
    return this.isOpen(id) ? this.total(id, time) : null;
  }

  mostActive(time, k) {
    const activity = new Map([...this.wristbands.keys()].filter((id) => this.isOpen(id)).map((id) => [id, 0]));
    const count = (id, amount) => {
      const owner = this.ownerAt(id, time);
      if (activity.has(owner)) activity.set(owner, activity.get(owner) + amount);
    };
    for (const [id, { moves }] of this.wristbands) {
      for (const { money } of moves) count(id, Math.abs(money));
    }
    for (const gift of this.gifts) {
      if (gift.acceptedAt === null) continue;
      count(gift.fromId, gift.amount);
      count(gift.toId, gift.amount);
    }
    return [...activity]
      .sort(([idA, a], [idB, b]) => b - a || (idA > idB ? 1 : -1))
      .slice(0, k)
      .map(([id, amount]) => ({ activity: amount, id }));
  }

  offer(time, fromId, toId, amount) {
    if (fromId === toId || !this.isOpen(fromId) || !this.isOpen(toId) || this.total(fromId, time) < amount) return null;
    this.gifts.push({ fromId, toId, amount, madeAt: time, acceptedAt: null });
    return this.gifts.length - 1;
  }

  isWaiting(gift, time) {
    return gift !== undefined && gift.acceptedAt === null && time < gift.madeAt + HOLD;
  }

  accept(time, id, giftId) {
    const gift = this.gifts[giftId];
    if (!this.isWaiting(gift, time) || !this.isOpen(id) || this.ownerAt(gift.toId, time) !== id) return false;
    gift.acceptedAt = time;
    return true;
  }

  combine(time, keptId, closedId) {
    if (keptId === closedId || !this.isOpen(keptId) || !this.isOpen(closedId)) return false;
    for (const gift of this.gifts) {
      if (!this.isWaiting(gift, time)) continue;
      const sides = [this.ownerAt(gift.fromId, time), this.ownerAt(gift.toId, time)].sort().join('\n');
      if (sides === [keptId, closedId].sort().join('\n')) return false;
    }
    Object.assign(this.wristbands.get(closedId), { closedAt: time, wentInto: keptId });
    return true;
  }

  balanceAt(time, id, at) {
    const wristband = this.wristbands.get(id);
    if (!wristband || at < wristband.openedAt || (wristband.closedAt !== null && at >= wristband.closedAt)) return null;
    return this.total(id, at);
  }
}
