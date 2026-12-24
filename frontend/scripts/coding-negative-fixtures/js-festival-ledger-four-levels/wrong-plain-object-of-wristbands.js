// Wrong: keeps the wristbands in a plain object, where constructor and __proto__ are already taken.
// Fails: Level 1: takes any string as an id, such as constructor or __proto__
// Fails: Level 2: lists every wristband when there are fewer than k, with 0 when no money has moved
// Approach 1 with the wristbands in a plain object.
const GIFT_WAITS_MS = 60_000;

function balanceOf(wristband, at) {
  return wristband.moves.reduce((sum, move) => (move.time <= at ? sum + move.money : sum), 0);
}

function activityOf(wristband) {
  return wristband.moves.reduce((sum, move) => sum + move.activity, 0);
}

export default class FestivalLedger {
  wristbands = {};
  gifts = {};
  giftCount = 0;

  find(id) {
    const wristband = this.wristbands[id];
    return wristband && wristband.closedAt === undefined ? wristband : undefined;
  }

  open(time, id) {
    if (this.wristbands[id]) {
      return false;
    }
    this.wristbands[id] = { id, openedAt: time, moves: [] };
    return true;
  }

  add(time, id, amount) {
    const wristband = this.find(id);
    if (!wristband) {
      return false;
    }
    wristband.moves.push({ time, money: amount, activity: amount });
    return true;
  }

  spend(time, id, amount) {
    const wristband = this.find(id);
    if (!wristband || amount > balanceOf(wristband, time)) {
      return false;
    }
    wristband.moves.push({ time, money: -amount, activity: amount });
    return true;
  }

  balance(time, id) {
    const wristband = this.find(id);
    return wristband ? balanceOf(wristband, time) : null;
  }

  mostActive(time, k) {
    return Object.values(this.wristbands)
      .filter((wristband) => wristband.closedAt === undefined)
      .map((wristband) => ({ id: wristband.id, activity: activityOf(wristband) }))
      .sort((a, b) => b.activity - a.activity || (a.id < b.id ? -1 : 1))
      .slice(0, k);
  }

  offer(time, fromId, toId, amount) {
    const from = this.find(fromId);
    const to = this.find(toId);
    if (!from || !to || from === to || amount > balanceOf(from, time)) {
      return null;
    }
    const refund = { time: time + GIFT_WAITS_MS, money: amount, activity: 0 };
    from.moves.push({ time, money: -amount, activity: 0 }, refund);
    this.giftCount += 1;
    this.gifts[this.giftCount] = { from, to, amount, refund };
    return this.giftCount;
  }

  accept(time, id, giftId) {
    const gift = this.gifts[giftId];
    if (!gift || gift.to !== this.find(id) || time >= gift.refund.time) {
      return false;
    }
    delete this.gifts[giftId];
    gift.refund.money = 0;
    gift.from.moves.push({ time, money: 0, activity: gift.amount });
    gift.to.moves.push({ time, money: gift.amount, activity: gift.amount });
    return true;
  }

  combine(time, keptId, closedId) {
    const kept = this.find(keptId);
    const closed = this.find(closedId);
    if (!kept || !closed || kept === closed) {
      return false;
    }
    const pair = [kept, closed];
    const waiting = Object.values(this.gifts).filter((gift) => time < gift.refund.time);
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
    const wristband = this.wristbands[id];
    if (!wristband || at < wristband.openedAt || at >= wristband.closedAt) {
      return null;
    }
    return balanceOf(wristband, at);
  }
}
