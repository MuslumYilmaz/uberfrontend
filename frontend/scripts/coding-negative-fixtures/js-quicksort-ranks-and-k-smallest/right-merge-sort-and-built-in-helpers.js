// Right: another algorithm for quickSort (a bottom-up merge sort, which the contract allows), with countSmaller and kSmallest built on the built-in sort, which they may use.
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

function quickSort(values) {
  assertValues(values, 'quickSort');
  let source = values.slice();
  let target = new Array(source.length);
  for (let width = 1; width < source.length; width *= 2) {
    for (let start = 0; start < source.length; start += 2 * width) {
      const middle = Math.min(start + width, source.length);
      const end = Math.min(start + 2 * width, source.length);
      let left = start;
      let right = middle;
      for (let out = start; out < end; out++) {
        if (left < middle && (right >= end || source[left] <= source[right])) {
          target[out] = source[left++];
        } else {
          target[out] = source[right++];
        }
      }
    }
    [source, target] = [target, source];
  }
  return source;
}

function countSmaller(values) {
  assertValues(values, 'countSmaller');
  const sorted = [...values].sort((a, b) => a - b);
  return values.map((value) => {
    let low = 0;
    let high = sorted.length;
    while (low < high) {
      const middle = (low + high) >> 1;
      if (sorted[middle] < value) {
        low = middle + 1;
      } else {
        high = middle;
      }
    }
    return low;
  });
}

function kSmallest(values, k) {
  assertValues(values, 'kSmallest');
  assertCount(k, values.length);
  return [...values].sort((a, b) => a - b).slice(0, k);
}

export default { quickSort, countSmaller, kSmallest };
