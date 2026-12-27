// Wrong: filters in place: it moves the matches to the front of the original array and shortens it.
// Fails: does not mutate original array
Array.prototype.myFilter = function (callbackFn, thisArg) {
  if (typeof callbackFn !== 'function') {
    throw new TypeError(`${callbackFn} is not a function`);
  }

  const length = this.length;
  let kept = 0;
  for (let i = 0; i < length; i++) {
    if (!(i in this)) continue;
    const value = this[i];
    if (callbackFn.call(thisArg, value, i, this)) {
      this[kept] = value;
      kept++;
    }
  }
  this.length = kept;
  return this;
};
