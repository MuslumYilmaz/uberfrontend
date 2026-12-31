// Right: tries one start after the other, and finds the next stronger hour on both sides.
function fuelAtStart(trip, capacity, reserve) {
  for (let start = reserve; start <= capacity; start += 1) {
    let tank = start;
    const works = trip.every((change) => {
      tank = Math.min(tank + change, capacity);
      return tank >= reserve;
    });
    if (works) return start;
  }
  return null;
}

// For every hour: the place of the next stronger hour in this list, or the length of the list.
function nextStronger(list) {
  const result = Array(list.length).fill(list.length);
  const waiting = [];
  list.forEach((wind, hour) => {
    while (waiting.length > 0 && list[waiting.at(-1)] < wind) result[waiting.pop()] = hour;
    waiting.push(hour);
  });
  return result;
}

function calmestStretches(winds) {
  const hours = winds.length;
  const end = nextStronger(winds);
  const turned = nextStronger([...winds].reverse());
  const wind = Array(hours).fill(Infinity);
  const start = Array(hours).fill(0);
  for (let hour = 0; hour < hours; hour += 1) {
    const from = hours - turned[hours - 1 - hour];
    const index = end[hour] - from - 1;
    if (winds[hour] < wind[index]) {
      wind[index] = winds[hour];
      start[index] = from;
    }
  }
  for (let index = hours - 2; index >= 0; index -= 1) {
    if (wind[index + 1] < wind[index]) {
      wind[index] = wind[index + 1];
      start[index] = start[index + 1];
    } else if (wind[index + 1] === wind[index]) {
      start[index] = Math.min(start[index], start[index + 1]);
    }
  }
  return wind.map((value, index) => ({ wind: value, start: start[index] }));
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
