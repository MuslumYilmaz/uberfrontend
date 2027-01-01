// Wrong: each item needs one more call of the function, and a long list overflows the call stack
// Fails: a list can have 20,000 items
const search = (list, check, i) => i < list.length && (Boolean(check(list[i], i, list)) || search(list, check, i + 1));

function some(list, check) {
  return search(list, check, 0);
}

function every(list, check) {
  return !search(list, negate(check), 0);
}

function none(list, check) {
  return !search(list, check, 0);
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
