// Right: both functions are methods of the object, and the second one calls the first one with this.
const lostProperty = {
  countItems(items) {
    const counts = new Map();
    for (const item of items) {
      counts.set(item, (counts.get(item) ?? 0) + 1);
    }
    return [...counts].sort((a, b) => b[1] - a[1]);
  },
  mostCommonFirst(items) {
    return this.countItems(items).flatMap(([item, count]) => Array(count).fill(item));
  },
};
export default lostProperty;
