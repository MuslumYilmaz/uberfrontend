// Wrong: the quickselect leaves out the numbers equal to the pivot, so a number that occurs twice counts once.
// Fails: handles negatives and duplicates
function select(nums, k) {
  const pivot = nums[Math.floor(nums.length / 2)];
  const smaller = nums.filter((n) => n < pivot);
  const larger = nums.filter((n) => n > pivot);

  if (k < smaller.length) return select(smaller, k);
  if (k === smaller.length) return pivot;
  return select(larger, k - smaller.length - 1);
}

export default function median(nums) {
  const n = nums.length;
  if (n === 0) return NaN;
  const mid = Math.floor(n / 2);
  if (n % 2 === 1) return select(nums, mid);
  return (select(nums, mid - 1) + select(nums, mid)) / 2;
}
