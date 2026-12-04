// Wrong: calls the callback for every index, holes included, as if they held undefined.
// Fails: forEach, map and reduce skip holes and read the length once, before the first call
// Fails: does its own searching and looping, without the built-in methods it replaces
// Fails: agrees with the built-in methods on generated inputs
function isRegExpLike(value) {
  if ((typeof value !== 'object' && typeof value !== 'function') || value === null) {
    return false;
  }
  const matcher = value[Symbol.match];
  return matcher !== undefined ? Boolean(matcher) : value instanceof RegExp;
}

function toText(value, name) {
  if (typeof value === 'symbol') {
    throw new TypeError(`includes cannot turn a symbol ${name} into a string`);
  }
  return String(value);
}

function toStart(position, length) {
  if (typeof position === 'symbol' || typeof position === 'bigint') {
    throw new TypeError('includes expects a position that converts to a number');
  }
  const number = Number(position);
  const whole = Number.isNaN(number) ? 0 : Math.trunc(number);
  return Math.min(Math.max(whole, 0), length);
}

function assertArrayAndCallback(array, callback, name) {
  if (!Array.isArray(array)) {
    throw new TypeError(`${name} expects an array`);
  }
  if (typeof callback !== 'function') {
    throw new TypeError(`${name} expects a callback function`);
  }
}

function includes(text, search, position) {
  if (text === null || text === undefined) {
    throw new TypeError('includes expects text that is not null or undefined');
  }
  const haystack = toText(text, 'text');
  if (isRegExpLike(search)) {
    throw new TypeError('includes does not accept a regular expression');
  }
  const needle = toText(search, 'search');
  const start = toStart(position, haystack.length);
  // Try every start from position on, comparing character by character.
  for (let i = start; i <= haystack.length - needle.length; i++) {
    let matched = 0;
    while (matched < needle.length && haystack[i + matched] === needle[matched]) {
      matched++;
    }
    if (matched === needle.length) {
      return true;
    }
  }
  return false;
}

function forEach(array, callback, thisArg) {
  assertArrayAndCallback(array, callback, 'forEach');
  const length = array.length;
  for (let i = 0; i < length; i++) {
    callback.call(thisArg, array[i], i, array);
  }
}

function map(array, callback, thisArg) {
  assertArrayAndCallback(array, callback, 'map');
  const length = array.length;
  const result = new Array(length);
  for (let i = 0; i < length; i++) {
    if (i in array) {
      result[i] = callback.call(thisArg, array[i], i, array);
    }
  }
  return result;
}

function reduce(array, callback, ...initial) {
  assertArrayAndCallback(array, callback, 'reduce');
  const length = array.length;
  let i = 0;
  let accumulator = initial[0];
  if (initial.length === 0) {
    while (i < length && !(i in array)) {
      i++;
    }
    if (i === length) {
      throw new TypeError('reduce of an array with no elements needs an initial value');
    }
    accumulator = array[i];
    i++;
  }
  for (; i < length; i++) {
    if (i in array) {
      accumulator = callback(accumulator, array[i], i, array);
    }
  }
  return accumulator;
}

const methods = { includes, forEach, map, reduce };
export default methods;
