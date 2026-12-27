// Right: a queue made of two stacks that knows the last digit of its zoom, visits in a list with 58 places, and boxes that go over from one helper to the other
class DigitQueue {
  constructor() {
    this.front = []; // the last digit from each lens to the end of this stack
    this.back = [];
    this.backDigit = 1;
  }

  get digit() {
    return ((this.front.at(-1) ?? 1) * this.backDigit) % 10;
  }

  push(lens) {
    this.back.push(lens);
    this.backDigit = (this.backDigit * lens) % 10;
  }

  shift() {
    if (this.front.length === 0) {
      while (this.back.length > 0) this.front.push((this.back.pop() * (this.front.at(-1) ?? 1)) % 10);
      this.backDigit = 1;
    }
    this.front.pop();
  }
}

class Museum {
  groupsWithRoundZoom(lenses) {
    const queue = new DigitQueue();
    let removed = 0;
    let groups = 0;
    for (const lens of lenses) {
      queue.push(lens);
      while (queue.digit === 0) {
        queue.shift();
        removed += 1;
      }
      groups += removed;
    }
    return groups;
  }

  partsWithoutThirdVisit(walk) {
    const visits = new Uint32Array(58);
    let parts = 0;
    let start = 0;
    for (let place = 0; place < walk.length; place += 1) {
      const room = walk.charCodeAt(place) - 65;
      visits[room] += 1;
      while (visits[room] === 3) {
        visits[walk.charCodeAt(start) - 65] -= 1;
        start += 1;
      }
      parts += place - start + 1;
    }
    return parts;
  }

  fairCuts(boxes) {
    let more = 0;
    let less = boxes.reduce((sum, photos) => sum + photos, 0);
    let cuts = 0;
    boxes.forEach((photos, position) => {
      if (position > 0 && more <= 2 * less && less <= 2 * more) cuts += 1;
      more += photos;
      less -= photos;
    });
    return cuts;
  }
}

export default new Museum();
