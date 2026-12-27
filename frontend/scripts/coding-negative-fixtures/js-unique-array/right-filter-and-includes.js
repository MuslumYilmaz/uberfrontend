// Right: the page's third approach, without a Set.
export default function unique(arr) {
  return arr.filter((item, idx) => !arr.slice(0, idx).includes(item));
}
