// Wrong: complete up to level 1; the later methods are still those of the starter.
// Fails: Level 2: ranks by money added plus money spent, highest first
// Fails: Level 2: puts wristbands with equal activity in alphabetical order
// Fails: Level 2: lists every wristband when there are fewer than k, with 0 when no money has moved
// Fails: Level 2: does not count refused calls
// Fails: Level 3: holds the money of a gift until it is accepted, and never returns it after that
// Fails: Level 3: lets nobody spend or offer held money
// Fails: Level 3: refuses an offer with an unknown id, to the same wristband, or above the balance
// Fails: Level 3: lets only the receiver accept a gift, and only once
// Fails: Level 3: keeps two gifts between the same wristbands apart
// Fails: Level 3: accepts a gift 59,999 ms after the offer, and refuses it 60,000 ms after
// Fails: Level 3: a gift that nobody accepts is back 60,000 ms after the offer, whatever call comes first
// Fails: Level 3: counts a gift as activity of both wristbands once it is accepted, not before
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
// Level 1 is complete and keeps one number per wristband. The later levels are still the starter's.
export default class FestivalLedger {
  #balances = new Map();

  open(time, id) {
    if (this.#balances.has(id)) return false;
    this.#balances.set(id, 0);
    return true;
  }

  add(time, id, amount) {
    if (!this.#balances.has(id)) return false;
    this.#balances.set(id, this.#balances.get(id) + amount);
    return true;
  }

  spend(time, id, amount) {
    if (!this.#balances.has(id) || this.#balances.get(id) < amount) return false;
    this.#balances.set(id, this.#balances.get(id) - amount);
    return true;
  }

  balance(time, id) {
    return this.#balances.get(id) ?? null;
  }

  mostActive(time, k) {
    // TODO Level 2: return the k most active wristbands as { id, activity } objects.
    throw new Error('Not implemented');
  }

  offer(time, fromId, toId, amount) {
    // TODO Level 3: offer a gift. Return its id, or null when the call is refused.
    throw new Error('Not implemented');
  }

  accept(time, id, giftId) {
    // TODO Level 3: accept a gift. Return true, or false when the call is refused.
    throw new Error('Not implemented');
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
