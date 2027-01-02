// Wrong: counts with filter, which asks all items
// Fails: stops when it has n yes answers
// Fails: stops when too few items are left
// Fails: does not call check when n is 0 or larger than the list
// Fails: a number from check ends the search like true or false
// Fails: check gets undefined for a hole in the list
// Fails: built-in methods such as some, find and forEach are not used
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
  return list.filter(check).length >= n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
