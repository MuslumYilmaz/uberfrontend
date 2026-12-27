// Wrong: never strips the leading ?, so it becomes part of the first key.
// Fails: empty input returns {}
const decode = (text) => decodeURIComponent(text.replace(/\+/g, ' '));

function assign(target, [key, next, ...rest], value) {
  if (next === undefined) {
    target[key] = key in target ? [].concat(target[key], value) : value;
  } else if (next === '') {
    target[key] = [].concat(target[key] ?? [], value);
  } else {
    target[key] ??= {};
    assign(target[key], [next, ...rest], value);
  }
}

export default function parseQueryStringAdvanced(qs) {
  const result = {};
  for (const pair of qs.split('&')) {
    const [rawKey, ...rest] = pair.split('=');
    const path = decode(rawKey).replace(/\]/g, '').split('[');
    if (path[0]) assign(result, path, decode(rest.join('=')));
  }
  return result;
}
