// Wrong: finds entries through a built-in Map kept next to the buckets, which the task rules out. From the round-1 review.
// Fails: stores, finds and iterates keys without the built-in Map or Set
const DEFAULT_BUCKET_COUNT = 8;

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

export default class HashMap {
  #hash;
  #buckets;
  #lookup = new Map();

  constructor({ hash = defaultHash, bucketCount = DEFAULT_BUCKET_COUNT } = {}) {
    if (typeof hash !== 'function') throw new TypeError('HashMap: hash must be a function');
    if (!Number.isInteger(bucketCount) || bucketCount < 1) {
      throw new RangeError('HashMap: bucketCount must be a positive integer');
    }
    this.#hash = hash;
    this.#buckets = Array.from({ length: bucketCount }, () => []);
  }

  get size() {
    return this.#lookup.size;
  }

  get bucketCount() {
    return this.#buckets.length;
  }

  #bucketFor(key) {
    const count = this.#buckets.length;
    return this.#buckets[((this.#hash(key) % count) + count) % count];
  }

  set(key, value) {
    const bucket = this.#bucketFor(key);
    const existing = this.#lookup.get(key);
    if (existing) {
      existing.value = value;
      return this;
    }
    const entry = { key, value };
    bucket.push(entry);
    this.#lookup.set(key, entry);
    if (this.#lookup.size > this.#buckets.length * 0.75) this.#grow();
    return this;
  }

  get(key) {
    this.#bucketFor(key);
    return this.#lookup.get(key)?.value;
  }

  has(key) {
    this.#bucketFor(key);
    return this.#lookup.has(key);
  }

  delete(key) {
    const bucket = this.#bucketFor(key);
    const entry = this.#lookup.get(key);
    if (!entry) return false;
    bucket.splice(bucket.indexOf(entry), 1);
    this.#lookup.delete(key);
    return true;
  }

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
