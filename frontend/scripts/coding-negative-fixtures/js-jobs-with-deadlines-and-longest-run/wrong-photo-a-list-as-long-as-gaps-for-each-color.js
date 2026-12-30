// Wrong: makes a list as long as gaps for every color, so many colors with many interruptions take far too long
// Fails: bestPhoto gives the right photo in time for thousands of colors and thousands of interruptions
function chooseRepairs(repairs) {
  const accepted = [];
  let closing = 0;
  for (const repair of [...repairs].sort((a, b) => a.readyBy - b.readyBy)) {
    accepted.push(repair);
    closing += repair.hours;
    if (closing <= repair.readyBy) continue;
    const longest = accepted.reduce((best, other, place) => (other.hours > accepted[best].hours ? place : best), 0);
    closing -= accepted.splice(longest, 1)[0].hours;
  }
  return accepted.map((repair) => repair.name);
}

function bestPhoto(street, gaps) {
  const seen = new Map();
  let best = null;
  for (let start = 0, end = 0; start < street.length; start = end) {
    const color = street[start];
    while (street[end] === color) end += 1;
    if (!seen.has(color)) seen.set(color, { sizes: new Array(gaps + 1).fill(0), groups: 0, doors: 0 });
    const entry = seen.get(color);
    const place = entry.groups % (gaps + 1);
    entry.doors += end - start - entry.sizes[place];
    entry.sizes[place] = end - start;
    entry.groups += 1;
    if (!best || entry.doors > best.doors) best = { color, doors: entry.doors };
  }
  return best;
}

const workshop = { chooseRepairs, bestPhoto };
export default workshop;
