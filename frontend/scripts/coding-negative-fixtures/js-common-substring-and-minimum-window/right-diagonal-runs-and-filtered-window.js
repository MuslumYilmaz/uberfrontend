// Right: walks each diagonal of the two texts counting runs, and slides the window over the positions of required characters only.
function longestCommonSubstring(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') {
    throw new TypeError('longestCommonSubstring expects two strings');
  }
  let bestLength = 0;
  let bestStart = 0;
  for (let offset = -(b.length - 1); offset < a.length; offset++) {
    let run = 0;
    for (let i = Math.max(0, offset); i < a.length && i - offset < b.length; i++) {
      run = a[i] === b[i - offset] ? run + 1 : 0;
      const start = i - run + 1;
      if (run > bestLength || (run === bestLength && run > 0 && start < bestStart)) {
        bestLength = run;
        bestStart = start;
      }
    }
  }
  return a.slice(bestStart, bestStart + bestLength);
}

function minimumWindow(text, required) {
  if (typeof text !== 'string' || typeof required !== 'string') {
    throw new TypeError('minimumWindow expects two strings');
  }
  if (required === '') {
    return '';
  }
  const need = {};
  for (const char of required) {
    need[char] = (need[char] || 0) + 1;
  }
  const positions = [];
  for (let i = 0; i < text.length; i++) {
    if (Object.prototype.hasOwnProperty.call(need, text[i])) {
      positions.push(i);
    }
  }
  const have = {};
  let complete = 0;
  const kinds = Object.keys(need).length;
  let best = null;
  let left = 0;
  for (let right = 0; right < positions.length; right++) {
    const char = text[positions[right]];
    have[char] = (have[char] || 0) + 1;
    if (have[char] === need[char]) {
      complete++;
    }
    while (complete === kinds) {
      const start = positions[left];
      const end = positions[right] + 1;
      if (best === null || end - start < best[1] - best[0]) {
        best = [start, end];
      }
      const leaving = text[start];
      have[leaving]--;
      if (have[leaving] < need[leaving]) {
        complete--;
      }
      left++;
    }
  }
  return best === null ? '' : text.slice(best[0], best[1]);
}

export default { longestCommonSubstring, minimumWindow };
