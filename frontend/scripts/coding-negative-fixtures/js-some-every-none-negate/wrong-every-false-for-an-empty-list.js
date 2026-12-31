// Wrong: says no when there is nothing to look at
// Fails: every is true for an empty list
// Fails: built-in methods such as some, find and forEach are not used
function some(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    if (check(list[i], i, list)) return true;
  }
  return false;
}

function every(list, check) {
  if (list.length === 0) return false;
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
  let found = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (found >= n || found + list.length - i < n) break;
    if (check(list[i], i, list)) found += 1;
  }
  return found >= n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
