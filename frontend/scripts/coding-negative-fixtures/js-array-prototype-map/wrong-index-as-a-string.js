// Wrong: loops over Object.keys to skip the holes, so the callback gets its index as a string.
// Fails: skips holes and preserves length/holes
Array.prototype.myMap = function (callbackFn, thisArg) {
  if (typeof callbackFn !== 'function') {
    throw new TypeError(`${callbackFn} is not a function`);
  }

  const result = new Array(this.length);
  for (const index of Object.keys(this)) {
    result[index] = callbackFn.call(thisArg, this[index], index, this);
  }
  return result;
};
