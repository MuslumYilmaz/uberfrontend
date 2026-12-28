// Wrong: decodes the whole query string before it splits it, so an encoded & inside a value ends the pair.
// Fails: treats + as space and decodes percent-encoding
function decode(text) {
  try {
    return decodeURIComponent(text.replace(/\+/g, ' '));
  } catch {
    return text;
  }
}

export default function parseQueryString(qs) {
  const params = {};
  for (const pair of decode(qs.replace(/^\?/, '')).split('&')) {
    const [key, ...rest] = pair.split('=');
    if (key) params[key] = rest.join('=');
  }
  return params;
}
