// Right: applies a lookahead regular expression to the integer digits alone, with a replacer function so the separator is inserted as it is.
export default function formatThousands(value, separator = ',') {
  if (typeof value !== 'number') throw new TypeError('value must be a number');
  if (typeof separator !== 'string') throw new TypeError('separator must be a string');
  const text = String(value);
  const match = /^(-?)(\d+)(\.\d+)?$/.exec(text);
  if (!match) return text;
  const [, sign, integer, fraction = ''] = match;
  return sign + integer.replace(/\B(?=(\d{3})+$)/g, () => separator) + fraction;
}
