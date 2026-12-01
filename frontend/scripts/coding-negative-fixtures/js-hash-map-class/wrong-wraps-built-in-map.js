// Wrong: keeps the entries in a built-in Map and only counts buckets, so iteration follows insertion order instead of the buckets.
// Fails: keys with a negative hash iterate in bucket order
// Fails: keys with very large hashes iterate in bucket order
// Fails: stores, finds and iterates keys without the built-in Map or Set
// Fails: iterates bucket by bucket, and within a bucket in the order keys were added
// Fails: keeps the order within a bucket when the table grows
const DEFAULT_BUCKET_COUNT = 8;

function defaultHash(key) {
  if (typeof key !== 'string' && typeof key !== 'number') {
    throw new TypeError('HashMap: without a hash option, a key must be a string or a number');
  }
  return 0;
}

export default class HashMap {
  #hash;
  #entries = new Map();
  #bucketCount;

  constructor({ hash = defaultHash, bucketCount = DEFAULT_BUCKET_COUNT } = {}) {
    if (typeof hash !== 'function') throw new TypeError('HashMap: hash must be a function');
    if (!Number.isInteger(bucketCount) || bucketCount < 1) {
      throw new RangeError('HashMap: bucketCount must be a positive integer');
    }
    this.#hash = hash;
    this.#bucketCount = bucketCount;
  }

  get size() {
    return this.#entries.size;
  }

  get bucketCount() {
    return this.#bucketCount;
  }

  set(key, value) {
    this.#hash(key);
    const isNew = !this.#entries.has(key);
    this.#entries.set(key, value);
    if (isNew && this.#entries.size > this.#bucketCount * 0.75) this.#bucketCount *= 2;
    return this;
  }

  get(key) {
    this.#hash(key);
    return this.#entries.get(key);
  }

  has(key) {
    this.#hash(key);
    return this.#entries.has(key);
  }

  delete(key) {
    this.#hash(key);
    return this.#entries.delete(key);
  }

  entries() {
    return this.#entries.entries();
  }

  keys() {
    return this.#entries.keys();
  }

  values() {
    return this.#entries.values();
  }

  [Symbol.iterator]() {
    return this.#entries.entries();
  }
}
