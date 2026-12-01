// Wrong: cuts the integer digits into threes from the left, so 1234 becomes '123,4'.
// Fails: puts a comma between every group of three digits, counted from the right
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') throw new TypeError('value must be a number');
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  const text = String(value);
  if (!Number.isFinite(value) || text.includes('e')) return text;
  const sign = text[0] === '-' ? '-' : '';
  const [integer, fraction] = text.slice(sign.length).split('.');
  const groups = [];
  for (let start = 0; start < integer.length; start += 3) groups.push(integer.slice(start, start + 3));
  return sign + groups.join(separator) + (fraction === undefined ? '' : `.${fraction}`);
}
