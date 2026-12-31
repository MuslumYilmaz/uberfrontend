// Right: a generator gives the answers, and for...of ends it
function* answersOf(list, check) {
  for (let index = 0; index < list.length; index += 1) {
    yield Boolean(check(list[index], index, list));
  }
}

function some(list, check) {
  for (const yes of answersOf(list, check)) {
    if (yes) return true;
  }
  return false;
}

function every(list, check) {
  for (const yes of answersOf(list, check)) {
    if (!yes) return false;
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
