// Right: a heap in which every item has four children, and in which items move without swaps
class PriorityQueue {
  #compare;
  #heap = [];

  constructor(compare) {
    this.#compare = compare;
  }

  get size() {
    return this.#heap.length;
  }

  peek() {
    return this.#heap.length > 0 ? this.#heap[0] : undefined;
  }

  push(item) {
    const heap = this.#heap;
    let hole = heap.length;
    heap.push(item);
    while (hole > 0) {
      const parent = (hole - 1) >> 2;
      if (this.#compare(item, heap[parent]) >= 0) break;
      heap[hole] = heap[parent];
      hole = parent;
    }
    heap[hole] = item;
  }

  pop() {
    const heap = this.#heap;
    if (heap.length <= 1) return heap.pop();
    const first = heap[0];
    const item = heap.pop();
    let hole = 0;
    for (;;) {
      const start = 4 * hole + 1;
      if (start >= heap.length) break;
      let best = start;
      const end = Math.min(start + 4, heap.length);
      for (let child = start + 1; child < end; child += 1) {
        if (this.#compare(heap[child], heap[best]) < 0) best = child;
      }
      if (this.#compare(item, heap[best]) <= 0) break;
      heap[hole] = heap[best];
      hole = best;
    }
    heap[hole] = item;
    return first;
  }
}

// Keeps the smallest minute of every group of boats in a tree. The boats are the leaves.
function tripStarts(backAt, trips, closing) {
  let leaves = 1;
  while (leaves < backAt.length) leaves *= 2;
  const tree = new Array(2 * leaves).fill(Infinity);
  backAt.forEach((minute, boat) => {
    tree[leaves + boat] = minute;
  });
  for (let node = leaves - 1; node > 0; node -= 1) tree[node] = Math.min(tree[2 * node], tree[2 * node + 1]);

  return trips.map((minutes) => {
    const start = tree[1];
    if (start + minutes > closing) return null;
    let node = 1;
    while (node < leaves) node = tree[2 * node] === start ? 2 * node : 2 * node + 1;
    tree[node] = start + minutes;
    while (node > 1) {
      node = Math.floor(node / 2);
      tree[node] = Math.min(tree[2 * node], tree[2 * node + 1]);
    }
    return start;
  });
}

// Goes through the people by rate and keeps the points of everybody so far in a tree of sums over all skill values.
function cheapestCrew(people, count) {
  if (people.length < count) return null;
  const skills = [...new Set(people.map((person) => person.skill))].sort((a, b) => a - b);
  const placeOf = new Map(skills.map((skill, index) => [skill, index + 1]));
  const counts = new Array(skills.length + 1).fill(0);
  const sums = new Array(skills.length + 1).fill(0);
  let top = 1;
  while (top * 2 <= skills.length) top *= 2;

  const byRate = [...people].sort((a, b) => a.lowestFee * b.skill - b.lowestFee * a.skill);
  let best = null;
  byRate.forEach((person, index) => {
    for (let place = placeOf.get(person.skill); place <= skills.length; place += place & -place) {
      counts[place] += 1;
      sums[place] += person.skill;
    }
    if (index + 1 < count) return;
    let place = 0;
    let missing = count;
    let points = 0;
    for (let step = top; step > 0; step = Math.floor(step / 2)) {
      if (place + step <= skills.length && counts[place + step] <= missing) {
        place += step;
        missing -= counts[place];
        points += sums[place];
      }
    }
    if (missing > 0) points += missing * skills[place];
    const total = points * (person.lowestFee / person.skill);
    if (best === null || total < best) best = total;
  });
  return best;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
