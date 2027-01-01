// Wrong: counts the item that was asked already as one that is left
// Fails: stops when too few items are left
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
  if (n === 0) return true;
  if (n > list.length) return false;
  let count = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (check(list[i], i, list)) count += 1;
    if (count === n) return true;
    if (count + list.length - i < n) return false;
  }
  return false;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
