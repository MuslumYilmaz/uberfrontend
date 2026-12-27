// Wrong: indexOf compares with ===, so it never finds NaN and every NaN is dropped.
// Fails: deduplicates NaN values
export default function unique(arr) {
  return arr.filter((item, idx) => arr.indexOf(item) === idx);
}
