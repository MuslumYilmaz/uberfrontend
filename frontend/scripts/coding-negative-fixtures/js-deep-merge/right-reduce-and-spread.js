// Right: one reduce over all keys, with a new object in each step
const isPlain = (value) =>
  value !== null && typeof value === 'object' && [Object.prototype, null].includes(Object.getPrototypeOf(value));

const namesOf = (...objects) => [...new Set(objects.flatMap((object) => Object.keys(object)))].filter((key) => key !== '__proto__');

function copy(value) {
  if (Array.isArray(value)) return value.map((item) => copy(item));
  return isPlain(value) ? mergeAt(value, {}, undefined, []) : value;
}

function mergeAt(base, changes, decide, path) {
  return namesOf(base, changes).reduce((result, key) => {
    const place = path.concat(key);
    const pick = () => {
      if (!Object.hasOwn(base, key)) return copy(changes[key]);
      if (!Object.hasOwn(changes, key)) return copy(base[key]);
      if (isPlain(base[key]) && isPlain(changes[key])) return mergeAt(base[key], changes[key], decide, place);
      if (Object.is(base[key], changes[key])) return copy(base[key]);
      return copy(decide(base[key], changes[key], place));
    };
    return { ...result, [key]: pick() };
  }, {});
}

const deepMerge = (base, changes, decide = (oldValue, newValue) => newValue) => mergeAt(base, changes, decide, []);

export default deepMerge;
