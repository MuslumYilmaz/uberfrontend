// Wrong: walks backwards through the gifts that are over, so the returns stand in the history in the wrong order.
// Fails: Level 4: balanceAt counts returned money from 60,000 ms after the offer, whatever call came first
class Wristband {
  constructor(id, time) {
    this.id = id;
    this.activity = 0;
    this.changes = [[time, 0]];
    this.sent = [];
    this.open = true;
  }

  // Walks backwards, because it takes gifts out of the list on the way.
  current(time) {
    for (let i = this.sent.length - 1; i >= 0; i--) {
      if (this.sent[i].ends <= time) {
        const [gift] = this.sent.splice(i, 1);
        this.write(gift.ends, gift.amount);
      }
    }
    return this.changes[this.changes.length - 1][1];
  }

  write(time, money) {
    this.changes.push([time, this.changes[this.changes.length - 1][1] + money]);
  }

  change(time, money) {
    this.current(time);
    this.write(time, money);
  }
}

export default class FestivalLedger {
  all = Object.create(null);
  counter = 0;

  get(id) {
    const wristband = this.all[`id:${id}`];
    return wristband && wristband.open ? wristband : null;
  }

  open(time, id) {
    if (this.all[`id:${id}`]) return false;
    this.all[`id:${id}`] = new Wristband(id, time);
    return true;
  }

  add(time, id, amount) {
    const wristband = this.get(id);
    if (!wristband) return false;
    wristband.change(time, amount);
    wristband.activity += amount;
    return true;
  }

  spend(time, id, amount) {
    const wristband = this.get(id);
    if (!wristband || wristband.current(time) < amount) return false;
    wristband.change(time, -amount);
    wristband.activity += amount;
    return true;
  }

  balance(time, id) {
    const wristband = this.get(id);
    return wristband ? wristband.current(time) : null;
  }

  mostActive(time, k) {
    const open = Object.values(this.all).filter((wristband) => wristband.open);
    const byId = open.sort((a, b) => a.id.localeCompare(b.id));
    // Array.prototype.sort is stable, so equal activity keeps the order by id.
    return byId.sort((a, b) => b.activity - a.activity).slice(0, k).map(({ activity, id }) => ({ activity, id }));
  }

  offer(time, fromId, toId, amount) {
    const from = this.get(fromId);
    const to = this.get(toId);
    if (!from || !to || fromId === toId || from.current(time) < amount) return null;
    from.change(time, -amount);
    const gift = { number: (this.counter += 7), to, amount, ends: time + 60_000 };
    from.sent.push(gift);
    return gift.number;
  }

  accept(time, id, giftId) {
    const receiver = this.get(id);
    if (!receiver) return false;
    for (const sender of Object.values(this.all)) {
      if (!sender.open) continue;
      sender.current(time);
      const gift = sender.sent.find((entry) => entry.number === giftId);
      if (!gift || gift.to !== receiver) continue;
      sender.sent = sender.sent.filter((entry) => entry !== gift);
      sender.activity += gift.amount;
      receiver.activity += gift.amount;
      receiver.change(time, gift.amount);
      return true;
    }
    return false;
  }

  combine(time, keptId, closedId) {
    const kept = this.get(keptId);
    const closed = this.get(closedId);
    if (!kept || !closed || keptId === closedId) return false;
    kept.current(time);
    const money = closed.current(time);
    if (kept.sent.some((gift) => gift.to === closed) || closed.sent.some((gift) => gift.to === kept)) return false;
    kept.write(time, money);
    kept.activity += closed.activity;
    kept.sent.push(...closed.sent.splice(0));
    for (const sender of Object.values(this.all)) {
      for (const gift of sender.sent) {
        if (gift.to === closed) gift.to = kept;
      }
    }
    closed.open = false;
    closed.changes.push([time, null]);
    return true;
  }

  balanceAt(time, id, at) {
    const wristband = this.all[`id:${id}`];
    if (!wristband) return null;
    if (wristband.open) wristband.current(time);
    const last = wristband.changes.filter(([changedAt]) => changedAt <= at).pop();
    return last ? last[1] : null;
  }
}
