// Wrong: stores each hash with its entry and matches keys by hash alone, so two keys with one hash become one key.
// Fails: keys that share a bucket are all kept and found
// Fails: with a hash option, any key works, and two objects are one key only when they are the same object
// Fails: the number 1 and the string "1" are different keys
// Fails: iterates bucket by bucket, and within a bucket in the order keys were added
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
  #bucketFor(hash) {
    const count = this.#buckets.length;
    return this.#buckets[((hash % count) + count) % count];
  }

  #find(key) {
    const hash = this.#hash(key);
    const bucket = this.#bucketFor(hash);
    return { hash, bucket, index: bucket.findIndex((entry) => entry.hash === hash) };
  }

  set(key, value) {
    const { hash, bucket, index } = this.#find(key);
    if (index !== -1) {
      bucket[index].value = value;
      return this;
    }
    bucket.push({ hash, key, value });
    this.#size += 1;
    if (this.#size > this.#buckets.length * 0.75) this.#grow();
    return this;
  }

  get(key) {
    const { bucket, index } = this.#find(key);
    return index === -1 ? undefined : bucket[index].value;
  }

  has(key) {
    return this.#find(key).index !== -1;
  }

  delete(key) {
    const { bucket, index } = this.#find(key);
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
      for (const entry of bucket) this.#bucketFor(entry.hash).push(entry);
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
