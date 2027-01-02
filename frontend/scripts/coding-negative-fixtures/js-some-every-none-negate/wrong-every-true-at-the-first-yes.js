// Wrong: one yes is enough
// Fails: every is true when check says yes for all items
// Fails: every stops at the first no
// Fails: every is true for an empty list
// Fails: check gets the item, the index and the list
// Fails: a number from check ends the search like true or false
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
    if (check(list[i], i, list)) return true;
  }
  return false;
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
