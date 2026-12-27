// Wrong: leaves out an empty string as if it were undefined, so { c: '' } loses its key.
// Fails: skips undefined, includes null as empty
const encode = (value) => encodeURIComponent(value === null ? '' : value);

export default function stringifyQueryString(params) {
  if (params === null || typeof params !== 'object' || Array.isArray(params)) {
    throw new TypeError('params must be a plain object');
  }

  const pairs = [];
  for (const key of Object.keys(params).sort()) {
    const value = params[key];
    if (value === undefined || value === '') continue;
    for (const item of Array.isArray(value) ? value : [value]) {
      pairs.push(`${encode(key)}=${encode(item)}`);
    }
  }
  return pairs.join('&');
}
