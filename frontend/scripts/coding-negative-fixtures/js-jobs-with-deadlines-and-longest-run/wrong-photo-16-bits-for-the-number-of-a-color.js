// Wrong: keeps the number of a color in 16 bits, so more than 65,536 colors share their numbers
// Fails: bestPhoto gives the right photo in time for thousands of colors and thousands of interruptions
function chooseRepairs(repairs) {
  const sorted = [...repairs].sort((a, b) => a.readyBy - b.readyBy);
  const kept = [];
  let closing = 0;
  for (const repair of sorted) {
    kept.push(repair);
    closing += repair.hours;
    if (closing > repair.readyBy) {
      let longest = 0;
      for (let i = 1; i < kept.length; i += 1) if (kept[i].hours > kept[longest].hours) longest = i;
      closing -= kept[longest].hours;
      kept.splice(longest, 1);
    }
  }
  return kept.map((r) => r.name);
}

function bestPhoto(street, gaps) {
  const idOf = new Map();
  const names = [];
  const ids = new Uint16Array(street.length);
  for (let i = 0; i < street.length; i += 1) {
    let id = idOf.get(street[i]);
    if (id === undefined) {
      id = names.length;
      idOf.set(street[i], id);
      names.push(street[i]);
    }
    ids[i] = id;
  }
  const runs = new Map();
  let start = 0;
  for (let i = 1; i <= ids.length; i += 1) {
    if (i === ids.length || ids[i] !== ids[start]) {
      if (!runs.has(ids[start])) runs.set(ids[start], []);
      runs.get(ids[start]).push(i - start);
      start = i;
    }
  }
  let best = null;
  for (const [id, sizes] of runs) {
    let doors = 0;
    for (let i = 0; i < sizes.length; i += 1) {
      doors += sizes[i];
      if (i > gaps) doors -= sizes[i - gaps - 1];
      if (!best || doors > best.doors) best = { color: names[id], doors };
    }
  }
  return best;
}

export default { chooseRepairs, bestPhoto };
