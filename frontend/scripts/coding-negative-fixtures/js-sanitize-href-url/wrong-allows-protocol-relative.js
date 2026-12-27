// Wrong: takes every URL without a scheme for a path on the same origin, so //evil.com gets through.
// Fails: blocks protocol-relative URLs and every literal backslash
const SAFE_SCHEMES = ['http:', 'https:', 'mailto:', 'tel:'];
const CONTROLS = /[\u0000-\u001f\u007f]|%[01][0-9a-f]|%7f/i;

export default function sanitizeHrefUrl(input) {
  if (typeof input !== 'string' || CONTROLS.test(input) || input.includes('\\')) return null;

  const value = input.trim();
  if (!value) return null;
  if (!/^[a-z][a-z\d+.-]*:/i.test(value)) return value;

  try {
    const url = new URL(value);
    return SAFE_SCHEMES.includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}
