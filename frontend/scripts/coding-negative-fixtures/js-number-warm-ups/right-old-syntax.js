// Right: old syntax: loops over indexes, a plain object as the store, and a constructor function.
function findPair(numbers, target) {
  var firstPosition = {};
  for (var i = 0; i < numbers.length; i++) {
    var missing = target - numbers[i];
    if (firstPosition.hasOwnProperty(missing)) {
      return [firstPosition[missing], i];
    }
    if (!firstPosition.hasOwnProperty(numbers[i])) {
      firstPosition[numbers[i]] = i;
    }
  }
  return null;
}

function negativesFirst(points) {
  var result = [];
  var i;
  for (i = 0; i < points.length; i++) {
    if (points[i] < 0) result.push(points[i]);
  }
  for (i = 0; i < points.length; i++) {
    if (!(points[i] < 0)) result.push(points[i]);
  }
  return result;
}

function nextLarger(number) {
  var digits = String(number).split('').map(Number);
  var i = digits.length - 1;
  while (i > 0 && digits[i - 1] >= digits[i]) i--;
  if (i <= 0) return null;
  var place = i - 1;
  var j = digits.length - 1;
  while (digits[j] <= digits[place]) j--;
  var swapped = digits[place];
  digits[place] = digits[j];
  digits[j] = swapped;
  for (var left = i, right = digits.length - 1; left < right; left++, right--) {
    swapped = digits[left];
    digits[left] = digits[right];
    digits[right] = swapped;
  }
  return parseInt(digits.join(''), 10);
}

function FactorLog() {
  this.products = [1];
}

FactorLog.prototype.record = function (factor) {
  if (factor === 0) {
    this.products = [1];
  } else {
    this.products.push(this.products[this.products.length - 1] * factor);
  }
};

FactorLog.prototype.productOfLast = function (k) {
  var length = this.products.length;
  return k >= length ? 0 : this.products[length - 1] / this.products[length - 1 - k];
};

export default {
  findPair: findPair,
  negativesFirst: negativesFirst,
  nextLarger: nextLarger,
  FactorLog: FactorLog,
};
