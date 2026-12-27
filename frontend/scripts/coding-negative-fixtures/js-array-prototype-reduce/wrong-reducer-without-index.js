// Wrong: calls the reducer with the accumulator and the value only, so a reducer that uses the index gets undefined.
// Fails: passes index and array correctly
Array.prototype.myReduce = function (callbackFn, initialValue) {
  const length = this.length;
  let accumulator = initialValue;
  let i = 0;

  if (arguments.length < 2) {
    while (i < length && !(i in this)) i++;
    if (i === length) throw new TypeError('Reduce of empty array with no initial value');
    accumulator = this[i];
    i++;
  }

  for (; i < length; i++) {
    if (i in this) accumulator = callbackFn(accumulator, this[i]);
  }
  return accumulator;
};
