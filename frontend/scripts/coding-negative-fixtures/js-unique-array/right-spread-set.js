// Right: the page's second approach, a Set spread back into an array.
export default function unique(arr) {
  return [...new Set(arr)];
}
