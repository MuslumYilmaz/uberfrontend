// Right: keeps the path as a chain of keys and makes a list only for a conflict
class Merger {
  constructor(decide) {
    this.decide = decide;
  }

  static isPlain(value) {
    if (value === null || typeof value !== 'object') return false;
    const prototype = Object.getPrototypeOf(value);
    return prototype === null || Object.getPrototypeOf(prototype) === null && prototype === Object.prototype;
  }

  static listOf(link) {
    const list = [];
    for (let at = link; at; at = at.before) list.unshift(at.key);
    return list;
  }

  copy(value) {
    if (Array.isArray(value)) return value.map(this.copy, this);
    return Merger.isPlain(value) ? this.merge(value, {}, null) : value;
  }

  merge(left, right, before) {
    const result = {};
    for (const source of [left, right]) {
      for (const key in source) {
        if (key === '__proto__' || !Object.hasOwn(source, key) || Object.hasOwn(result, key)) continue;
        result[key] = this.pick(left, right, { key, before });
      }
    }
    return result;
  }

  pick(left, right, link) {
    const { key } = link;
    if (!Object.hasOwn(right, key)) return this.copy(left[key]);
    if (!Object.hasOwn(left, key)) return this.copy(right[key]);
    if (Merger.isPlain(left[key]) && Merger.isPlain(right[key])) return this.merge(left[key], right[key], link);
    if (Object.is(left[key], right[key]) || !this.decide) return this.copy(right[key]);
    return this.copy(this.decide(left[key], right[key], Merger.listOf(link)));
  }
}

function deepMerge(base, changes, decide) {
  return new Merger(decide).merge(base, changes, null);
}

export default deepMerge;
