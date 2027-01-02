// Wrong: the return ends only the callback of forEach
// Fails: some is true when check says yes for one item or more
// Fails: some stops at the first yes
// Fails: a truthy value means yes, and a falsy value means no
// Fails: the result is true or false, and never the value from check
// Fails: a number from check ends the search like true or false
// Fails: check gets undefined for a hole in the list
// Fails: check can call the same function again
// Fails: built-in methods such as some, find and forEach are not used
function some(list, check) {
  list.forEach((item, index) => {
    if (check(item, index, list)) return true;
  });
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
  let found = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (found >= n || found + list.length - i < n) break;
    if (check(list[i], i, list)) found += 1;
  }
  return found >= n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
