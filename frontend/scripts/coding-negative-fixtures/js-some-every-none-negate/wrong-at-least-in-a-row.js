// Wrong: a no in between starts the counter again
// Fails: is true when check says yes for n items or more
// Fails: adds one for each yes, also when check returns a larger number
// Fails: stops when it has n yes answers
// Fails: stops when too few items are left
// Fails: does not call check when n is 0 or larger than the list
// Fails: a number from check ends the search like true or false
// Fails: check can call the same function again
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
  if (n === 0) return true;
  let row = 0;
  for (let i = 0; i < list.length; i += 1) {
    row = check(list[i], i, list) ? row + 1 : 0;
    if (row === n) return true;
  }
  return false;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
