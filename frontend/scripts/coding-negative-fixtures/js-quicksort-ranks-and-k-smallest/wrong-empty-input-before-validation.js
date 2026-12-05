// Wrong: quickSort and countSmaller return [] for any input with a length of 0 before checking it, so an empty string, an empty typed array or { length: 0 } gives [] instead of a TypeError.
// Fails: throws a TypeError only when values is not an array of finite numbers
function assertValues(values, name) {
  if (!Array.isArray(values)) {
    throw new TypeError(`${name} expects an array of finite numbers`);
  }
  for (let i = 0; i < values.length; i++) {
    if (!(i in values) || typeof values[i] !== 'number' || !Number.isFinite(values[i])) {
      throw new TypeError(`${name} expects every element to be a finite number`);
    }
  }
}

function assertCount(k, length) {
  if (typeof k !== 'number' || !Number.isInteger(k) || k < 0 || k > length) {
    throw new TypeError('kSmallest expects k to be an integer from 0 to the length of values');
  }
}

function sortRange(list, low, high) {
  while (low < high) {
    const pivot = list[low + ((high - low) >> 1)];
    let lt = low;
    let gt = high;
    let i = low;
    while (i <= gt) {
      const value = list[i];
      if (value < pivot) {
        list[i] = list[lt];
        list[lt] = value;
        lt++;
        i++;
      } else if (value > pivot) {
        list[i] = list[gt];
        list[gt] = value;
        gt--;
      } else {
        i++;
      }
    }
    if (lt - low < high - gt) {
      sortRange(list, low, lt - 1);
      low = gt + 1;
    } else {
      sortRange(list, gt + 1, high);
      high = lt - 1;
    }
  }
}

function quickSort(values) {
  if (values.length === 0) {
    return [];
  }
  assertValues(values, 'quickSort');
  const result = values.slice();
  sortRange(result, 0, result.length - 1);
  return result;
}

function countSmaller(values) {
  if (values.length === 0) {
    return [];
  }
  assertValues(values, 'countSmaller');
  const sorted = quickSort(values);
  const firstIndex = new Map();
  sorted.forEach((value, i) => {
    if (!firstIndex.has(value)) {
      firstIndex.set(value, i);
    }
  });
  return values.map((value) => firstIndex.get(value));
}

function kSmallest(values, k) {
  assertValues(values, 'kSmallest');
  assertCount(k, values.length);
  return quickSort(values).slice(0, k);
}

const ordering = { quickSort, countSmaller, kSmallest };
export default ordering;
