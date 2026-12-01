// Wrong: keeps size and bucketCount in public fields, so outside code can overwrite them.
// Fails: size and bucketCount cannot be changed from outside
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

const sameKey = (a, b) => a === b || (a !== a && b !== b);

export default class HashMap {
  constructor({ hash = defaultHash, bucketCount = DEFAULT_BUCKET_COUNT } = {}) {
    if (typeof hash !== 'function') throw new TypeError('HashMap: hash must be a function');
    if (!Number.isInteger(bucketCount) || bucketCount < 1) {
      throw new RangeError('HashMap: bucketCount must be a positive integer');
    }
    this.hash = hash;
    this.buckets = Array.from({ length: bucketCount }, () => []);
    this.size = 0;
    this.bucketCount = bucketCount;
  }

  bucketFor(key) {
    const count = this.buckets.length;
    return this.buckets[((this.hash(key) % count) + count) % count];
  }

  set(key, value) {
    const bucket = this.bucketFor(key);
    const entry = bucket.find((candidate) => sameKey(candidate.key, key));
    if (entry) {
      entry.value = value;
      return this;
    }
    bucket.push({ key, value });
    this.size += 1;
    if (this.size > this.buckets.length * 0.75) {
      const old = this.buckets;
      this.buckets = Array.from({ length: old.length * 2 }, () => []);
      this.bucketCount = this.buckets.length;
      for (const oldBucket of old) {
        for (const moved of oldBucket) this.bucketFor(moved.key).push(moved);
      }
    }
    return this;
  }

  get(key) {
    return this.bucketFor(key).find((entry) => sameKey(entry.key, key))?.value;
  }

  has(key) {
    return this.bucketFor(key).some((entry) => sameKey(entry.key, key));
  }

  delete(key) {
    const bucket = this.bucketFor(key);
    const index = bucket.findIndex((entry) => sameKey(entry.key, key));
    if (index === -1) return false;
    bucket.splice(index, 1);
    this.size -= 1;
    return true;
  }

  *entries() {
    for (const bucket of this.buckets) {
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
