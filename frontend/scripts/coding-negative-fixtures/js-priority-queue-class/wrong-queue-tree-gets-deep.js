// Wrong: the queue is a search tree without any balance. It gets as deep as a list when the items come from both ends in turns.
// Fails: calls compare at most 200,000 times for 2,000 pushes, peeks and pops
class PriorityQueue {
  #root = null;
  #first = null;
  #last = null;
  #size = 0;
  #compare;

  constructor(compare) {
    this.#compare = compare;
  }

  get size() {
    return this.#size;
  }

  #attach(parent, side, node) {
    parent[side] = node;
    node.parent = parent;
  }

  push(item) {
    const node = { item, left: null, right: null, parent: null };
    this.#size += 1;
    if (!this.#root) {
      this.#root = this.#first = this.#last = node;
    } else if (this.#compare(item, this.#last.item) >= 0) {
      this.#attach(this.#last, 'right', node);
      this.#last = node;
    } else if (this.#compare(item, this.#first.item) < 0) {
      this.#attach(this.#first, 'left', node);
      this.#first = node;
    } else {
      let current = this.#root;
      while (true) {
        const side = this.#compare(item, current.item) < 0 ? 'left' : 'right';
        if (!current[side]) {
          this.#attach(current, side, node);
          return;
        }
        current = current[side];
      }
    }
  }

  peek() {
    return this.#first ? this.#first.item : undefined;
  }

  pop() {
    const node = this.#first;
    if (!node) return undefined;
    const { right, parent } = node;
    if (parent) parent.left = right;
    else this.#root = right;
    if (right) right.parent = parent;
    let next = right || parent;
    if (right) while (next.left) next = next.left;
    this.#first = next;
    if (!this.#root) this.#last = null;
    this.#size -= 1;
    return node.item;
  }
}

function tripStarts(backAt, trips, closing) {
  const boats = new PriorityQueue((a, b) => a - b);
  const fleet = Int32Array.from(backAt).sort();
  let next = 0;
  return trips.map((minutes) => {
    const fromFleet = next < fleet.length && (boats.size === 0 || fleet[next] <= boats.peek());
    const start = fromFleet ? fleet[next] : boats.peek() ?? Infinity;
    if (start + minutes > closing) return null;
    if (fromFleet) next += 1;
    else boats.pop();
    boats.push(start + minutes);
    return start;
  });
}

function cheapestCrew(people, count) {
  const sorted = people.map((p) => ({ skill: p.skill, rate: p.lowestFee / p.skill })).sort((a, b) => a.rate - b.rate);
  const counts = new Array(2001).fill(0);
  let size = 0;
  let points = 0;
  let top = 0;
  let lowest = null;
  for (const { skill, rate } of sorted) {
    counts[skill] += 1;
    size += 1;
    points += skill;
    top = Math.max(top, skill);
    if (size > count) {
      while (counts[top] === 0) top -= 1;
      counts[top] -= 1;
      points -= top;
      size -= 1;
    }
    if (size === count && (lowest === null || points * rate < lowest)) lowest = points * rate;
  }
  return lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
