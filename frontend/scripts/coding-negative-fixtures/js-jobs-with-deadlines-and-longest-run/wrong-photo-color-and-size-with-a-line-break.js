// Wrong: joins a color and a size with a line break and splits the text again
// Fails: takes every color as it is written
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
  const packed = [];
  let size = 0;
  for (let i = 0; i < street.length; i += 1) {
    size += 1;
    if (street[i + 1] !== street[i]) {
      packed.push(`${street[i]}\n${size}`);
      size = 0;
    }
  }
  const runs = new Map();
  for (const entry of packed) {
    const [color, count] = entry.split('\n');
    if (!runs.has(color)) runs.set(color, []);
    runs.get(color).push(Number(count));
  }
  let best = null;
  for (const [color, sizes] of runs) {
    let doors = 0;
    for (let i = 0; i < sizes.length; i += 1) {
      doors += sizes[i];
      if (i > gaps) doors -= sizes[i - gaps - 1];
      if (!best || doors > best.doors) best = { color, doors };
    }
  }
  return best;
}

export default { chooseRepairs, bestPhoto };
