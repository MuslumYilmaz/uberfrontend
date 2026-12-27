// Right: the queue is a tree of linked nodes (a pairing heap), and boats and people go through it as objects
class PriorityQueue {
  constructor(compare) {
    this.compare = compare;
    this.root = null;
    this.count = 0;
  }

  get size() {
    return this.count;
  }

  peek() {
    return this.root === null ? undefined : this.root.item;
  }

  push(item) {
    const node = { item, child: null, sibling: null };
    this.root = this.root === null ? node : this.join(this.root, node);
    this.count += 1;
  }

  pop() {
    if (this.root === null) {
      return undefined;
    }
    const { item, child } = this.root;
    this.count -= 1;

    // Join the children two by two, then join the pairs from the last to the first.
    const pairs = [];
    let node = child;
    while (node !== null) {
      const second = node.sibling;
      const next = second === null ? null : second.sibling;
      node.sibling = null;
      if (second !== null) {
        second.sibling = null;
      }
      pairs.push(second === null ? node : this.join(node, second));
      node = next;
    }
    this.root = pairs.reduceRight((joined, pair) => (joined === null ? pair : this.join(joined, pair)), null);
    return item;
  }

  join(a, b) {
    const [upper, lower] = this.compare(b.item, a.item) < 0 ? [b, a] : [a, b];
    lower.sibling = upper.child;
    upper.child = lower;
    return upper;
  }
}

function tripStarts(backAt, trips, closing) {
  const boats = new PriorityQueue((a, b) => a.minute - b.minute);
  backAt.forEach((minute, number) => boats.push({ number, minute }));
  return trips.map((minutes) => {
    if (boats.size === 0 || boats.peek().minute + minutes > closing) {
      return null;
    }
    const boat = boats.pop();
    const start = boat.minute;
    boat.minute += minutes;
    boats.push(boat);
    return start;
  });
}

function cheapestCrew(people, count) {
  if (people.length < count) {
    return null;
  }
  const order = people.map((person) => ({ person, rate: person.lowestFee / person.skill }));
  order.sort((a, b) => a.rate - b.rate);
  const crew = new PriorityQueue((a, b) => b.person.skill - a.person.skill);
  let points = 0;
  let lowest = Infinity;
  for (const entry of order) {
    crew.push(entry);
    points += entry.person.skill;
    if (crew.size > count) {
      points -= crew.pop().person.skill;
    }
    if (crew.size === count) {
      lowest = Math.min(lowest, points * entry.rate);
    }
  }
  return lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
