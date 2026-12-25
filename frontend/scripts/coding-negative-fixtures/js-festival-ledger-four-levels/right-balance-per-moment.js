// Right: one Map per wristband from a time to the balance after the last call at that time.
// Written from the page text alone. Each wristband has a Map from a time to the balance it had after the last call at
// that time, so a second change at the same time writes over the first one.
export default class FestivalLedger {
  constructor() {
    this.wristbands = new Map();
    this.waiting = [];
    this.lastGiftId = 100;
  }

  get(id) {
    const wristband = this.wristbands.get(id);
    return wristband && !wristband.closed ? wristband : null;
  }

  change(wristband, time, money) {
    wristband.balance += money;
    wristband.balances.set(time, wristband.balance);
  }

  bringBack(time) {
    while (this.waiting.length > 0 && this.waiting[0].end <= time) {
      const gift = this.waiting.shift();
      this.change(gift.sender, gift.end, gift.amount);
    }
  }

  open(time, id) {
    if (this.wristbands.has(id)) return false;
    this.wristbands.set(id, { id, balance: 0, activity: 0, closed: false, balances: new Map([[time, 0]]) });
    return true;
  }

  add(time, id, amount) {
    this.bringBack(time);
    const wristband = this.get(id);
    if (!wristband) return false;
    this.change(wristband, time, amount);
    wristband.activity += amount;
    return true;
  }

  spend(time, id, amount) {
    this.bringBack(time);
    const wristband = this.get(id);
    if (!wristband || amount > wristband.balance) return false;
    this.change(wristband, time, -amount);
    wristband.activity += amount;
    return true;
  }

  balance(time, id) {
    this.bringBack(time);
    const wristband = this.get(id);
    return wristband ? wristband.balance : null;
  }

  mostActive(time, k) {
    const list = [];
    this.wristbands.forEach(({ id, activity, closed }) => {
      if (!closed) list.push({ id, activity });
    });
    const compare = (a, b) => {
      if (a.activity > b.activity) return -1;
      if (a.activity < b.activity) return 1;
      return a.id < b.id ? -1 : 1;
    };
    return list.sort(compare).filter((_, index) => index < k);
  }

  offer(time, fromId, toId, amount) {
    this.bringBack(time);
    const sender = this.get(fromId);
    const receiver = this.get(toId);
    if (!sender || !receiver || sender === receiver) return null;
    if (amount > sender.balance) return null;
    this.change(sender, time, -amount);
    this.lastGiftId += 1;
    this.waiting.push({ giftId: this.lastGiftId, sender, receiver, amount, end: time + 60000 });
    return this.lastGiftId;
  }

  accept(time, id, giftId) {
    this.bringBack(time);
    const receiver = this.get(id);
    const gift = this.waiting.find((each) => each.giftId === giftId);
    if (!receiver || !gift || gift.receiver !== receiver) return false;
    this.waiting = this.waiting.filter((each) => each !== gift);
    this.change(receiver, time, gift.amount);
    receiver.activity += gift.amount;
    gift.sender.activity += gift.amount;
    return true;
  }

  combine(time, keptId, closedId) {
    this.bringBack(time);
    const kept = this.get(keptId);
    const closing = this.get(closedId);
    if (!kept || !closing || kept === closing) return false;
    for (const { sender, receiver } of this.waiting) {
      if (sender === kept && receiver === closing) return false;
      if (sender === closing && receiver === kept) return false;
    }
    for (const gift of this.waiting) {
      if (gift.sender === closing) gift.sender = kept;
      if (gift.receiver === closing) gift.receiver = kept;
    }
    this.change(kept, time, closing.balance);
    kept.activity += closing.activity;
    closing.closed = true;
    closing.balances.set(time, null);
    return true;
  }

  balanceAt(time, id, at) {
    this.bringBack(time);
    let answer = null;
    for (const [from, balance] of this.wristbands.get(id)?.balances ?? []) {
      if (from > at) break;
      answer = balance;
    }
    return answer;
  }
}
