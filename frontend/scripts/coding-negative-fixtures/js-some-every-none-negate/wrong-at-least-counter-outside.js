// Wrong: the counter is outside, so the next call goes on with the old number
// Fails: is true when check says yes for n items or more
// Fails: adds one for each yes, also when check returns a larger number
// Fails: stops when it has n yes answers
// Fails: stops when too few items are left
// Fails: check gets the item, the index and the list
// Fails: a truthy value means yes, and a falsy value means no
// Fails: the result is true or false, and never the value from check
// Fails: a number from check ends the search like true or false
// Fails: check gets undefined for a hole in the list
// Fails: items such as 0, null and an empty string count too
// Fails: check can call the same function again
// Fails: a list can have 20,000 items
let found = 0;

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
  for (let i = 0; i < list.length && found < n && found + list.length - i >= n; i += 1) {
    if (check(list[i], i, list)) found += 1;
  }
  return found >= n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
