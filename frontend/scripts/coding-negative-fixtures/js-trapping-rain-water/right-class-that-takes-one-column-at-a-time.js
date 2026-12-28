// Right: a class takes the heights one by one and knows the total after each of them.
class Landscape {
  #open = [];
  #position = 0;
  water = 0;

  add(height) {
    let filled = 0;
    while (this.#open.length > 0) {
      const side = this.#open.at(-1);
      const level = Math.min(side.height, height);
      this.water += (level - filled) * (this.#position - side.position - 1);
      filled = level;
      if (side.height > height) {
        break;
      }
      this.#open.pop();
    }
    this.#open.push({ height, position: this.#position });
    this.#position += 1;
  }
}

export default function waterAfterRain(heights) {
  const landscape = new Landscape();
  for (const height of heights) {
    landscape.add(height);
  }
  return landscape.water;
}
