// Wrong: a stretch ends at an hour with the same wind, so a row of equal hours falls apart.
// Fails: works with equal values next to each other
// Fails: works with hours without wind
// Fails: sees that two winds are different when they are almost the same
// Fails: gives the right answers for 80 short lists
// Fails: gives the right answers in time when the wind gets weaker at first and then stronger again
// Fails: gives the right answers in time when the wind is the same in every hour
// Fails: gives the right answers in time when two winds take turns
function fuelAtStart(trip, capacity, reserve) {
  // What the tank has to hold at this point, so that the rest of the trip works.
  let needed = reserve; // at the end of the trip, the reserve is enough
  for (let index = trip.length - 1; index >= 0; index -= 1) {
    needed = Math.max(reserve, needed - trip[index]);
    if (needed > capacity) return null; // here, not even a full tank is enough
  }
  return Math.ceil(needed);
}

// For every hour: the next hour in this list that is not calmer.
function nextBorder(list) {
  const result = Array(list.length).fill(list.length);
  const waiting = [];
  list.forEach((wind, hour) => {
    while (waiting.length > 0 && list[waiting[waiting.length - 1]] <= wind) result[waiting.pop()] = hour;
    waiting.push(hour);
  });
  return result;
}

function calmestStretches(winds) {
  const hours = winds.length;
  const best = Array(hours).fill(null);
  const keepCalmer = (index, stretch) => {
    const known = best[index];
    if (stretch === null) return;
    if (known === null || stretch.wind < known.wind || (stretch.wind === known.wind && stretch.start < known.start)) {
      best[index] = stretch;
    }
  };
  const right = nextBorder(winds);
  const left = nextBorder([...winds].reverse()).reverse();
  winds.forEach((wind, hour) => {
    const start = hours - left[hour];
    keepCalmer(right[hour] - start - 1, { wind, start });
  });
  for (let index = hours - 2; index >= 0; index -= 1) keepCalmer(index, best[index + 1]);
  return best;
}

const harbour = { fuelAtStart, calmestStretches };
export default harbour;
