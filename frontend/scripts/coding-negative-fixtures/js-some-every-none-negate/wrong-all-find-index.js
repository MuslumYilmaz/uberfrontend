// Wrong: uses findIndex: it visits holes and stops, but it is not an own loop
// Fails: built-in methods such as some, find and forEach are not used
function some(list, check) {
  return list.findIndex(check) !== -1;
}

function every(list, check) {
  return list.findIndex(negate(check)) === -1;
}

function none(list, check) {
  return list.findIndex(check) === -1;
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
