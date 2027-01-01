// Wrong: the counter is outside and starts at 0 in each call, but an inner call changes it too
// Fails: check can call the same function again
let count = 0;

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
  count = 0;
  if (n === 0) return true;
  for (let i = 0; i < list.length; i += 1) {
    if (n - count > list.length - i) return false;
    if (check(list[i], i, list)) count += 1;
    if (count === n) return true;
  }
  return false;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
