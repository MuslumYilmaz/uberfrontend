// Right: keeps the accepted repairs sorted by hours with a search in halves, and a queue of groups for each color with shift
function chooseRepairs(repairs) {
  const byLastHour = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const byHours = [];
  let closing = 0;
  for (const repair of byLastHour) {
    let low = 0;
    let high = byHours.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (byHours[middle].hours < repair.hours) low = middle + 1;
      else high = middle;
    }
    byHours.splice(low, 0, repair);
    closing += repair.hours;
    if (closing > repair.readyBy) closing -= byHours.pop().hours;
  }
  return byHours.sort((a, b) => a.readyBy - b.readyBy).map((repair) => repair.name);
}

function bestPhoto(street, gaps) {
  const photos = new Map();
  let best = null;
  let previous;
  for (const color of street) {
    if (!photos.has(color)) photos.set(color, { groups: [], doors: 0 });
    const photo = photos.get(color);
    if (color !== previous) {
      photo.groups.push(0);
      if (photo.groups.length > gaps + 1) photo.doors -= photo.groups.shift();
    }
    photo.groups[photo.groups.length - 1] += 1;
    photo.doors += 1;
    if (!best || photo.doors > best.doors) best = { color, doors: photo.doors };
    previous = color;
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
