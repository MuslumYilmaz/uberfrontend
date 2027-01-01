// Wrong: gives up when exactly enough items are left
// Fails: is true when check says yes for n items or more
// Fails: adds one for each yes, also when check returns a larger number
// Fails: stops when too few items are left
// Fails: does not call check when n is 0 or larger than the list
// Fails: check gets the item, the index and the list
// Fails: check gets undefined for a hole in the list
// Fails: items such as 0, null and an empty string count too
// Fails: check can call the same function again
// Fails: built-in methods such as some, find and forEach are not used
// Fails: a list can have 20,000 items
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
  if (n === 0) return true;
  let count = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (check(list[i], i, list)) count += 1;
    if (count === n) return true;
    if (count + list.length - i - 1 <= n) return false;
  }
  return false;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
