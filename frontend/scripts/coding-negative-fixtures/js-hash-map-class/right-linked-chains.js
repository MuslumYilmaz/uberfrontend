// Right: each bucket is a singly linked list of nodes that remember their hash, so growing never calls the hash again; new nodes go to the tail.
const DEFAULT_BUCKET_COUNT = 8;

// FNV-1a over the type and the text of the key, as an unsigned 32-bit integer.
function fnv1a(key) {
  if (typeof key !== 'string' && typeof key !== 'number') {
    throw new TypeError('without a hash option, keys must be strings or numbers');
  }
  const text = (typeof key === 'number' ? '#' : '$') + String(key);
  let hash = 0x811c9dc5;
  for (const char of text) {
    hash ^= char.codePointAt(0);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function sameValueZero(a, b) {
  if (typeof a === 'number' && typeof b === 'number') return a === b || (Number.isNaN(a) && Number.isNaN(b));
  return a === b;
}

export default class HashMap {
  #hash;
  #heads;
  #count = 0;

  constructor(options = {}) {
    const hash = options.hash === undefined ? fnv1a : options.hash;
    const bucketCount = options.bucketCount === undefined ? DEFAULT_BUCKET_COUNT : options.bucketCount;
    if (typeof hash !== 'function') throw new TypeError('hash must be a function');
    if (typeof bucketCount !== 'number' || !Number.isInteger(bucketCount) || bucketCount <= 0) {
      throw new RangeError('bucketCount must be a positive integer');
    }
    this.#hash = hash;
    this.#heads = new Array(bucketCount).fill(null);
  }

  get size() {
    return this.#count;
  }

  get bucketCount() {
    return this.#heads.length;
  }

  #slot(hash) {
    const remainder = hash % this.#heads.length;
    return remainder < 0 ? remainder + this.#heads.length : remainder;
  }

  // The node holding key, and the last node of its chain, for appending.
  #locate(key) {
    const hash = this.#hash(key);
    const slot = this.#slot(hash);
    let node = this.#heads[slot];
    let tail = null;
    while (node) {
      if (sameValueZero(node.key, key)) return { hash, slot, node, tail };
      tail = node;
      node = node.next;
    }
    return { hash, slot, node: null, tail };
  }

  #append(node) {
    node.next = null;
    const slot = this.#slot(node.hash);
    if (!this.#heads[slot]) {
      this.#heads[slot] = node;
      return;
    }
    let last = this.#heads[slot];
    while (last.next) last = last.next;
    last.next = node;
  }

  set(key, value) {
    const found = this.#locate(key);
    if (found.node) {
      found.node.value = value;
      return this;
    }
    const node = { key, value, hash: found.hash, next: null };
    if (found.tail) found.tail.next = node;
    else this.#heads[found.slot] = node;
    this.#count += 1;
    if (this.#count * 4 > this.#heads.length * 3) {
      const nodes = [...this.#nodes()];
      this.#heads = new Array(this.#heads.length * 2).fill(null);
      for (const moved of nodes) this.#append(moved);
    }
    return this;
  }

  get(key) {
    const { node } = this.#locate(key);
    return node ? node.value : undefined;
  }

  has(key) {
    return this.#locate(key).node !== null;
  }

  delete(key) {
    const { slot, node, tail } = this.#locate(key);
    if (!node) return false;
    if (tail) tail.next = node.next;
    else this.#heads[slot] = node.next;
    this.#count -= 1;
    return true;
  }

  *#nodes() {
    for (const head of this.#heads) {
      for (let node = head; node; node = node.next) yield node;
    }
  }

  *entries() {
    for (const node of this.#nodes()) yield [node.key, node.value];
  }

  *keys() {
    for (const node of this.#nodes()) yield node.key;
  }

  *values() {
    for (const node of this.#nodes()) yield node.value;
  }

  [Symbol.iterator]() {
    return this.entries();
  }
}
