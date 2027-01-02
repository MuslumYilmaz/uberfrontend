// Wrong: a later no writes over the yes
// Fails: some is true when check says yes for one item or more
// Fails: some stops at the first yes
// Fails: a number from check ends the search like true or false
// Fails: check gets undefined for a hole in the list
function some(list, check) {
  let found = false;
  for (let i = 0; i < list.length; i += 1) {
    found = Boolean(check(list[i], i, list));
  }
  return found;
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
