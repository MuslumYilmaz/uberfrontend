// Wrong: fills up to the next higher column on each side. A still higher one can stand behind it.
// Fails: handles a column in the middle of a wide dip
export default function waterAfterRain(heights) {
  const nextHigher = (list) => {
    const result = new Array(list.length).fill(0);
    const waiting = [];
    list.forEach((height, i) => {
      while (waiting.length > 0 && list[waiting[waiting.length - 1]] < height) {
        result[waiting.pop()] = height;
      }
      waiting.push(i);
    });
    return result;
  };
  const list = [...heights];
  const right = nextHigher(list);
  const left = nextHigher([...list].reverse()).reverse();
  return list.reduce((water, height, i) => water + Math.max(0, Math.min(left[i], right[i]) - height), 0);
}
