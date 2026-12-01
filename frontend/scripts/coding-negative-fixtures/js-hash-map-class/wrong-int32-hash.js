// Wrong: truncates the hash to a 32-bit integer with | 0 before taking the remainder, so a hash of 2 ** 31 or more lands in another bucket.
// Fails: keys with very large hashes iterate in bucket order
const DEFAULT_BUCKET_COUNT = 8;

// The default hash takes strings and numbers. A number is hashed through its text, so 0 and -0 share a hash.
function defaultHash(key) {
  if (typeof key !== 'string' && typeof key !== 'number') {
    throw new TypeError('HashMap: without a hash option, a key must be a string or a number');
  }
  const text = `${typeof key}:${key}`;
  let hash = 0;
  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) | 0;
  }
  return hash;
}

// SameValueZero, the rule Map uses: NaN matches NaN, and 0 matches -0.
const sameKey = (a, b) => a === b || (a !== a && b !== b);

export default class HashMap {
  #hash;
  #buckets;
  #size = 0;

  constructor({ hash = defaultHash, bucketCount = DEFAULT_BUCKET_COUNT } = {}) {
    if (typeof hash !== 'function') throw new TypeError('HashMap: hash must be a function');
    if (!Number.isInteger(bucketCount) || bucketCount < 1) {
      throw new RangeError('HashMap: bucketCount must be a positive integer');
    }
    this.#hash = hash;
    this.#buckets = Array.from({ length: bucketCount }, () => []);
  }

  get size() {
    return this.#size;
  }

  get bucketCount() {
    return this.#buckets.length;
  }

  // The remainder of the hash, moved up by the bucket count when it is negative.
  #bucketFor(key) {
    const count = this.#buckets.length;
    const hash = this.#hash(key) | 0;
    return this.#buckets[((hash % count) + count) % count];
  }

  set(key, value) {
    const bucket = this.#bucketFor(key);
    const entry = bucket.find((candidate) => sameKey(candidate.key, key));
    if (entry) {
      entry.value = value;
      return this;
    }
    bucket.push({ key, value });
    this.#size += 1;
    if (this.#size > this.#buckets.length * 0.75) this.#grow();
    return this;
  }

  get(key) {
    return this.#bucketFor(key).find((entry) => sameKey(entry.key, key))?.value;
  }

  has(key) {
    return this.#bucketFor(key).some((entry) => sameKey(entry.key, key));
  }

  delete(key) {
    const bucket = this.#bucketFor(key);
    const index = bucket.findIndex((entry) => sameKey(entry.key, key));
    if (index === -1) return false;
    bucket.splice(index, 1);
    this.#size -= 1;
    return true;
  }

  // Twice the buckets; every entry moves to its bucket under the new count, in the order iteration visits them.
  #grow() {
    const old = this.#buckets;
    this.#buckets = Array.from({ length: old.length * 2 }, () => []);
    for (const bucket of old) {
      for (const entry of bucket) this.#bucketFor(entry.key).push(entry);
    }
  }

  *entries() {
    for (const bucket of this.#buckets) {
      for (const { key, value } of bucket) yield [key, value];
    }
  }

  *keys() {
    for (const [key] of this.entries()) yield key;
  }

  *values() {
    for (const [, value] of this.entries()) yield value;
  }

  [Symbol.iterator]() {
    return this.entries();
  }
}
