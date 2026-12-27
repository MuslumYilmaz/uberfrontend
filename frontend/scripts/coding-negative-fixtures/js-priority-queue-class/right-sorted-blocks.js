// Right: the queue is a list of short sorted lists, so that a new item moves only a few others
class PriorityQueue {
  static #LONGEST = 256;
  #blocks = []; // Every block is sorted, and its last item comes out first. The last block holds the next items.
  #compare;
  #count = 0;

  constructor(compare) {
    this.#compare = compare;
  }

  get size() {
    return this.#count;
  }

  peek() {
    return this.#blocks.at(-1)?.at(-1);
  }

  pop() {
    const block = this.#blocks.at(-1);
    if (!block) {
      return undefined;
    }
    this.#count -= 1;
    const item = block.pop();
    if (block.length === 0) {
      this.#blocks.pop();
    }
    return item;
  }

  push(item) {
    this.#count += 1;
    if (this.#blocks.length === 0) {
      this.#blocks.push([item]);
      return;
    }
    // The first block whose last item comes out before the new one, or the last block.
    const at = Math.min(this.#search(this.#blocks, (block) => block.at(-1), item), this.#blocks.length - 1);
    const block = this.#blocks[at];
    block.splice(this.#search(block, (other) => other, item), 0, item);
    if (block.length > PriorityQueue.#LONGEST) {
      this.#blocks.splice(at + 1, 0, block.splice(PriorityQueue.#LONGEST / 2));
    }
  }

  #search(list, itemOf, item) {
    let low = 0;
    let high = list.length;
    while (low < high) {
      const middle = (low + high) >>> 1;
      if (this.#compare(itemOf(list[middle]), item) <= 0) high = middle;
      else low = middle + 1;
    }
    return low;
  }
}

// The boats that were not out yet are a sorted list. Only the boats that were out go into the queue.
function tripStarts(backAt, trips, closing) {
  const unused = [...backAt].sort((a, b) => b - a);
  const used = new PriorityQueue((a, b) => a - b);
  return trips.map((minutes) => {
    const fromList = unused.at(-1) ?? Infinity;
    const fromQueue = used.peek() ?? Infinity;
    const start = Math.min(fromList, fromQueue);
    if (start + minutes > closing) return null;
    if (fromList <= fromQueue) unused.pop();
    else used.pop();
    used.push(start + minutes);
    return start;
  });
}

function cheapestCrew(people, count) {
  if (count > people.length) {
    return null;
  }
  const byRate = people.slice().sort((a, b) => a.lowestFee * b.skill - b.lowestFee * a.skill);
  const start = byRate.slice(0, count);
  const crew = new PriorityQueue((a, b) => b.skill - a.skill);
  let points = 0;
  for (const person of start) {
    crew.push(person);
    points += person.skill;
  }
  const last = start[count - 1];
  let lowest = (points * last.lowestFee) / last.skill;
  for (const person of byRate.slice(count)) {
    if (person.skill >= crew.peek().skill) continue;
    points += person.skill - crew.pop().skill;
    crew.push(person);
    lowest = Math.min(lowest, (points * person.lowestFee) / person.skill);
  }
  return lowest;
}

const lakeTown = { PriorityQueue, tripStarts, cheapestCrew };
export default lakeTown;
