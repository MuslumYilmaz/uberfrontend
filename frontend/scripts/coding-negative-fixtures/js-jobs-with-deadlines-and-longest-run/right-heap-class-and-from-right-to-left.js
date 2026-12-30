// Right: a class with private fields for the heap, and a street that is read from right to left
class LongestFirst {
  #items = [];

  push(item) {
    let i = this.#items.push(item) - 1;
    for (let up = (i - 1) >> 1; i > 0 && this.#items[up].hours < item.hours; up = (i - 1) >> 1) {
      [this.#items[i], this.#items[up]] = [this.#items[up], this.#items[i]];
      i = up;
    }
  }

  pop() {
    const top = this.#items[0];
    const last = this.#items.pop();
    if (this.#items.length === 0) return top;
    this.#items[0] = last;
    let i = 0;
    for (;;) {
      let most = i;
      if (this.#items[2 * i + 1]?.hours > this.#items[most].hours) most = 2 * i + 1;
      if (this.#items[2 * i + 2]?.hours > this.#items[most].hours) most = 2 * i + 2;
      if (most === i) return top;
      [this.#items[i], this.#items[most]] = [this.#items[most], this.#items[i]];
      i = most;
    }
  }
}

function chooseRepairs(repairs) {
  const byLastHour = Array.from(repairs).sort((a, b) => a.readyBy - b.readyBy || a.hours - b.hours);
  const accepted = new LongestFirst();
  const names = new Set();
  let closing = 0;
  for (const repair of byLastHour) {
    accepted.push(repair);
    names.add(repair.name);
    closing += repair.hours;
    while (closing > repair.readyBy) {
      const longest = accepted.pop();
      names.delete(longest.name);
      closing -= longest.hours;
    }
  }
  return [...names];
}

function bestPhoto(street, gaps) {
  const photos = {};
  let most = 0;
  let winner = null;
  for (let house = street.length - 1; house >= 0; house -= 1) {
    const color = street[house];
    const photo = (photos[color] ??= { groups: [], first: 0, doors: 0 });
    if (street[house + 1] === color) {
      photo.groups[photo.groups.length - 1] += 1;
    } else {
      photo.groups.push(1);
      if (photo.groups.length - photo.first > gaps + 1) {
        photo.doors -= photo.groups[photo.first];
        photo.first += 1;
      }
    }
    photo.doors += 1;
    if (photo.doors > most) {
      most = photo.doors;
      winner = color;
    }
  }
  return winner === null ? null : { doors: most, color: winner };
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
