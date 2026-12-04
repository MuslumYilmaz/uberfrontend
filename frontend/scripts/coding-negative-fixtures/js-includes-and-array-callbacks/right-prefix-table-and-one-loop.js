// Right: a prefix-table search, and map and reduce built on one forEach loop.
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
  if (needle === '') {
    return true;
  }
  // overlap[k] is the length of the longest proper prefix of needle that is also a suffix of its first k + 1 characters.
  const overlap = new Array(needle.length).fill(0);
  for (let i = 1, k = 0; i < needle.length; i++) {
    while (k > 0 && needle[i] !== needle[k]) {
      k = overlap[k - 1];
    }
    if (needle[i] === needle[k]) {
      k++;
    }
    overlap[i] = k;
  }
  for (let i = start, k = 0; i < haystack.length; i++) {
    while (k > 0 && haystack[i] !== needle[k]) {
      k = overlap[k - 1];
    }
    if (haystack[i] === needle[k]) {
      k++;
    }
    if (k === needle.length) {
      return true;
    }
  }
  return false;
}

// forEach is the one loop; map and reduce are built on it.
function forEach(array, callback, thisArg) {
  assertArrayAndCallback(array, callback, 'forEach');
  for (let i = 0, length = array.length; i < length; i++) {
    if (i in array) {
      Reflect.apply(callback, thisArg, [array[i], i, array]);
    }
  }
}

function map(array, callback, thisArg) {
  assertArrayAndCallback(array, callback, 'map');
  const result = [];
  result.length = array.length;
  forEach(array, (value, index, source) => {
    result[index] = Reflect.apply(callback, thisArg, [value, index, source]);
  });
  return result;
}

function reduce(array, callback) {
  assertArrayAndCallback(array, callback, 'reduce');
  let started = arguments.length > 2;
  let accumulator = arguments[2];
  forEach(array, (value, index, source) => {
    if (started) {
      accumulator = callback(accumulator, value, index, source);
    } else {
      accumulator = value;
      started = true;
    }
  });
  if (!started) {
    throw new TypeError('reduce of an array with no elements needs an initial value');
  }
  return accumulator;
}

const methods = { includes, forEach, map, reduce };
export default methods;
