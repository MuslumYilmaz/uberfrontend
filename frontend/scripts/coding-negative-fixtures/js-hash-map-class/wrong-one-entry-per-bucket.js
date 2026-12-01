// Wrong: keeps one entry per bucket, so a key that lands in a taken bucket pushes the key already there out.
// Fails: keys that share a bucket are all kept and found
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
  #hash;
  #slots;
  #size = 0;

  constructor({ hash = defaultHash, bucketCount = DEFAULT_BUCKET_COUNT } = {}) {
    if (typeof hash !== 'function') throw new TypeError('HashMap: hash must be a function');
    if (!Number.isInteger(bucketCount) || bucketCount < 1) {
      throw new RangeError('HashMap: bucketCount must be a positive integer');
    }
    this.#hash = hash;
    this.#slots = new Array(bucketCount).fill(null);
  }

  get size() {
    return this.#size;
  }

  get bucketCount() {
    return this.#slots.length;
  }

  #indexFor(key) {
    const count = this.#slots.length;
    return ((this.#hash(key) % count) + count) % count;
  }

  set(key, value) {
    const index = this.#indexFor(key);
    const slot = this.#slots[index];
    if (slot && sameKey(slot.key, key)) {
      slot.value = value;
      return this;
    }
    if (!slot) this.#size += 1;
    this.#slots[index] = { key, value };
    if (this.#size > this.#slots.length * 0.75) {
      const old = this.#slots;
      this.#slots = new Array(old.length * 2).fill(null);
      this.#size = 0;
      for (const entry of old) if (entry) this.set(entry.key, entry.value);
    }
    return this;
  }

  get(key) {
    const slot = this.#slots[this.#indexFor(key)];
    return slot && sameKey(slot.key, key) ? slot.value : undefined;
  }

  has(key) {
    const slot = this.#slots[this.#indexFor(key)];
    return Boolean(slot) && sameKey(slot.key, key);
  }

  delete(key) {
    const index = this.#indexFor(key);
    const slot = this.#slots[index];
    if (!slot || !sameKey(slot.key, key)) return false;
    this.#slots[index] = null;
    this.#size -= 1;
    return true;
  }

  *entries() {
    for (const slot of this.#slots) if (slot) yield [slot.key, slot.value];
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
