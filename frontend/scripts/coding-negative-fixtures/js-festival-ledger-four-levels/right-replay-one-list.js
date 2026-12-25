// Right: keeps one list of all calls that worked and replays it up to a time for every answer.
// Keeps one list of the calls that worked and replays it up to a time for every answer.
export default class FestivalLedger {
  constructor() {
    this.calls = [];
    this.lastGift = 0;
  }

  replay(until) {
    const usedIds = new Set();
    const wristbands = new Map();
    let gifts = [];
    const passTime = (now) => {
      for (const gift of gifts.filter((entry) => entry.madeAt + 60_000 <= now)) {
        wristbands.get(gift.from).balance += gift.amount;
      }
      gifts = gifts.filter((entry) => entry.madeAt + 60_000 > now);
    };
    for (const call of this.calls) {
      if (call.time > until) {
        break;
      }
      passTime(call.time);
      switch (call.type) {
        case 'open':
          usedIds.add(call.id);
          wristbands.set(call.id, { balance: 0, activity: 0 });
          break;
        case 'move':
          wristbands.get(call.id).balance += call.money;
          wristbands.get(call.id).activity += Math.abs(call.money);
          break;
        case 'offer':
          wristbands.get(call.from).balance -= call.amount;
          gifts.push({ giftId: call.giftId, from: call.from, to: call.to, amount: call.amount, madeAt: call.time });
          break;
        case 'accept': {
          const gift = gifts.find((entry) => entry.giftId === call.giftId);
          gifts.splice(gifts.indexOf(gift), 1);
          wristbands.get(gift.to).balance += gift.amount;
          wristbands.get(gift.to).activity += gift.amount;
          wristbands.get(gift.from).activity += gift.amount;
          break;
        }
        default: {
          const closed = wristbands.get(call.closedId);
          const kept = wristbands.get(call.keptId);
          kept.balance += closed.balance;
          kept.activity += closed.activity;
          wristbands.delete(call.closedId);
          gifts = gifts.map((gift) => ({
            ...gift,
            from: gift.from === call.closedId ? call.keptId : gift.from,
            to: gift.to === call.closedId ? call.keptId : gift.to,
          }));
        }
      }
    }
    passTime(until);
    return { usedIds, wristbands, gifts };
  }

  open(time, id) {
    if (this.replay(time).usedIds.has(id)) {
      return false;
    }
    this.calls.push({ time, type: 'open', id });
    return true;
  }

  add(time, id, amount) {
    if (!this.replay(time).wristbands.has(id)) {
      return false;
    }
    this.calls.push({ time, type: 'move', id, money: amount });
    return true;
  }

  spend(time, id, amount) {
    const wristband = this.replay(time).wristbands.get(id);
    if (!wristband || wristband.balance < amount) {
      return false;
    }
    this.calls.push({ time, type: 'move', id, money: -amount });
    return true;
  }

  balance(time, id) {
    const wristband = this.replay(time).wristbands.get(id);
    return wristband ? wristband.balance : null;
  }

  mostActive(time, k) {
    const ranked = [];
    for (const [id, { activity }] of this.replay(time).wristbands) {
      ranked.push({ id, activity });
    }
    ranked.sort((a, b) => (a.activity === b.activity ? a.id.localeCompare(b.id) : b.activity - a.activity));
    return ranked.slice(0, k);
  }

  offer(time, fromId, toId, amount) {
    const { wristbands } = this.replay(time);
    if (!wristbands.has(fromId) || !wristbands.has(toId) || fromId === toId || wristbands.get(fromId).balance < amount) {
      return null;
    }
    this.lastGift += 1;
    this.calls.push({ time, type: 'offer', giftId: this.lastGift, from: fromId, to: toId, amount });
    return this.lastGift;
  }

  accept(time, id, giftId) {
    const gift = this.replay(time).gifts.find((entry) => entry.giftId === giftId);
    if (!gift || gift.to !== id) {
      return false;
    }
    this.calls.push({ time, type: 'accept', giftId });
    return true;
  }

  combine(time, keptId, closedId) {
    const { wristbands, gifts } = this.replay(time);
    if (keptId === closedId || !wristbands.has(keptId) || !wristbands.has(closedId)) {
      return false;
    }
    const both = new Set([keptId, closedId]);
    if (gifts.some((gift) => both.has(gift.from) && both.has(gift.to))) {
      return false;
    }
    this.calls.push({ time, type: 'combine', keptId, closedId });
    return true;
  }

  balanceAt(time, id, at) {
    const wristband = this.replay(at).wristbands.get(id);
    return wristband ? wristband.balance : null;
  }
}
