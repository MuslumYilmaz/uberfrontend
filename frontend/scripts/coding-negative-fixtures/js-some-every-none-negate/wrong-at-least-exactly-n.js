// Wrong: false when there are more than n
// Fails: is true when check says yes for n items or more
// Fails: adds one for each yes, also when check returns a larger number
// Fails: stops when it has n yes answers
// Fails: stops when too few items are left
// Fails: does not call check when n is 0 or larger than the list
// Fails: the result is true or false, and never the value from check
// Fails: a number from check ends the search like true or false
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
  let count = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (check(list[i], i, list)) count += 1;
  }
  return count === n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
