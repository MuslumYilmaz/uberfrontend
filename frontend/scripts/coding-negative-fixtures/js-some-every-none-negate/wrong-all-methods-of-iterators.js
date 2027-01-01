// Wrong: uses some and every of list.values(): they visit holes and stop, but they are no own loop
// Fails: built-in methods such as some, find and forEach are not used
function some(list, check) {
  return list.values().some((item, index) => check(item, index, list));
}

function every(list, check) {
  return list.values().every((item, index) => check(item, index, list));
}

function none(list, check) {
  return !list.values().some((item, index) => check(item, index, list));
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
