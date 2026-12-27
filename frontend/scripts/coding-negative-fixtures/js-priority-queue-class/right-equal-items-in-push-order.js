// Right: equal items come out in the order in which they were pushed, and size is a plain field
class PriorityQueue {
  constructor(compare) {
    this.size = 0;
    this._heap = [null]; // The first item stands at 1, so the children of n are 2n and 2n + 1.
    this._pushed = 0;
    this._before = (a, b) => {
      const result = compare(a.item, b.item);
      return result < 0 || (result === 0 && a.number < b.number);
    };
  }

  push(item) {
    const entry = { item, number: this._pushed };
    this._pushed += 1;
    this.size += 1;
    this._heap.push(entry);
    let at = this.size;
    while (at > 1) {
      const above = Math.floor(at / 2);
      if (this._before(this._heap[above], entry)) break;
      this._heap[at] = this._heap[above];
      at = above;
    }
    this._heap[at] = entry;
  }

  peek() {
    if (this.size === 0) return undefined;
    return this._heap[1].item;
  }

  pop() {
    if (this.size === 0) return undefined;
    const { item } = this._heap[1];
    const entry = this._heap.pop();
    this.size -= 1;
    if (this.size > 0) {
      let at = 1;
      while (2 * at <= this.size) {
        let below = 2 * at;
        if (below < this.size && this._before(this._heap[below + 1], this._heap[below])) below += 1;
        if (!this._before(this._heap[below], entry)) break;
        this._heap[at] = this._heap[below];
        at = below;
      }
      this._heap[at] = entry;
    }
    return item;
  }
}

function tripStarts(backAt, trips, closing) {
  const queue = new PriorityQueue((a, b) => {
    if (a.minute === b.minute) return 0;
    return a.minute < b.minute ? -1 : 1;
  });
  backAt.forEach((minute, number) => {
    if (minute < closing) queue.push({ number, minute });
  });
  const starts = [];
  for (const minutes of trips) {
    if (queue.size === 0 || queue.peek().minute + minutes > closing) {
      starts.push(null);
    } else {
      const { number, minute } = queue.pop();
      starts.push(minute);
      queue.push({ number, minute: minute + minutes });
    }
  }
  return starts;
}

function cheapestCrew(people, count) {
  const waiting = new PriorityQueue((a, b) => a.lowestFee / a.skill - b.lowestFee / b.skill);
  people.forEach((person) => waiting.push(person));
  const crew = new PriorityQueue((a, b) => b.skill - a.skill);
  let points = 0;
  let lowest = Number.POSITIVE_INFINITY;
  while (waiting.size > 0) {
    const person = waiting.pop();
    crew.push(person);
    points += person.skill;
    if (crew.size > count) points -= crew.pop().skill;
    if (crew.size === count) lowest = Math.min(lowest, (points * person.lowestFee) / person.skill);
  }
  return lowest === Number.POSITIVE_INFINITY ? null : lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
