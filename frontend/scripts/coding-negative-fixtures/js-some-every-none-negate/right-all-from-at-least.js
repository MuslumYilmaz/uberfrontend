// Right: some, every and none are special cases of atLeast
function some(list, check) {
  return atLeast(list, 1, check);
}

function every(list, check) {
  return atLeast(list, list.length, check);
}

function none(list, check) {
  return !some(list, check);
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
