// Wrong: right answers, but for n = 0 the first item is asked
// Fails: does not call check when n is 0 or larger than the list
function some(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    if (check(list[i], i, list)) return true;
  }
  return false;
}

function every(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    if (!check(list[i], i, list)) return false;
  }
  return true;
}

function none(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    if (check(list[i], i, list)) return false;
  }
  return true;
}

function negate(check) {
  return function (...args) {
    return !check.apply(this, args);
  };
}

function atLeast(list, n, check) {
  if (n > list.length) return false;
  let count = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (check(list[i], i, list)) count += 1;
    if (count >= n) return true;
    if (count + list.length - i - 1 < n) return false;
  }
  return count >= n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
