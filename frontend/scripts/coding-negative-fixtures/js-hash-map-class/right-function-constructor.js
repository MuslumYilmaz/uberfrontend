// Right: a constructor function with prototype methods and accessor properties, buckets of [key, value] pairs, and arrays from keys(), values() and entries().
function HashMap(options) {
  var settings = options || {};
  var hash = settings.hash === undefined ? defaultHash : settings.hash;
  var bucketCount = settings.bucketCount === undefined ? 8 : settings.bucketCount;
  if (typeof hash !== 'function') throw new TypeError('hash must be a function');
  if (!Number.isInteger(bucketCount) || bucketCount < 1) throw new RangeError('bucketCount must be a positive integer');
  var state = { hash: hash, buckets: emptyBuckets(bucketCount), size: 0 };
  Object.defineProperty(this, '_state', { value: state });
}

function defaultHash(key) {
  if (typeof key === 'number') key = 'n' + key;
  else if (typeof key === 'string') key = 's' + key;
  else throw new TypeError('without a hash option, keys must be strings or numbers');
  var hash = 5381;
  for (var index = 0; index < key.length; index++) hash = ((hash << 5) + hash + key.charCodeAt(index)) | 0;
  return hash;
}

function emptyBuckets(count) {
  var buckets = [];
  for (var index = 0; index < count; index++) buckets.push([]);
  return buckets;
}

// SameValueZero: Object.is, except that 0 and -0 match.
function sameKey(a, b) {
  return Object.is(a, b) || (a === 0 && b === 0);
}

function bucketOf(state, key) {
  var count = state.buckets.length;
  var remainder = state.hash(key) % count;
  return state.buckets[remainder < 0 ? remainder + count : remainder];
}

function indexIn(bucket, key) {
  for (var index = 0; index < bucket.length; index++) {
    if (sameKey(bucket[index][0], key)) return index;
  }
  return -1;
}

Object.defineProperty(HashMap.prototype, 'size', {
  get: function () {
    return this._state.size;
  },
});

Object.defineProperty(HashMap.prototype, 'bucketCount', {
  get: function () {
    return this._state.buckets.length;
  },
});

HashMap.prototype.set = function (key, value) {
  var state = this._state;
  var bucket = bucketOf(state, key);
  var index = indexIn(bucket, key);
  if (index !== -1) {
    bucket[index][1] = value;
    return this;
  }
  bucket.push([key, value]);
  state.size++;
  if (state.size / state.buckets.length > 0.75) {
    var pairs = this.entries();
    state.buckets = emptyBuckets(state.buckets.length * 2);
    pairs.forEach(function (pair) {
      bucketOf(state, pair[0]).push(pair);
    });
  }
  return this;
};

HashMap.prototype.get = function (key) {
  var bucket = bucketOf(this._state, key);
  var index = indexIn(bucket, key);
  return index === -1 ? undefined : bucket[index][1];
};

HashMap.prototype.has = function (key) {
  return indexIn(bucketOf(this._state, key), key) !== -1;
};

HashMap.prototype.delete = function (key) {
  var bucket = bucketOf(this._state, key);
  var index = indexIn(bucket, key);
  if (index === -1) return false;
  bucket.splice(index, 1);
  this._state.size--;
  return true;
};

HashMap.prototype.entries = function () {
  var pairs = [];
  this._state.buckets.forEach(function (bucket) {
    bucket.forEach(function (pair) {
      pairs.push(pair);
    });
  });
  return pairs.map(function (pair) {
    return [pair[0], pair[1]];
  });
};

HashMap.prototype.keys = function () {
  return this.entries().map(function (pair) {
    return pair[0];
  });
};

HashMap.prototype.values = function () {
  return this.entries().map(function (pair) {
    return pair[1];
  });
};

HashMap.prototype[Symbol.iterator] = function () {
  return this.entries()[Symbol.iterator]();
};

export default HashMap;
