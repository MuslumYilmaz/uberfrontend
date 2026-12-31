// Wrong: a 3 is a yes for the result, but only the value true ends the loop
// Fails: a number from check ends the search like true or false
function some(list, check) {
  let found = false;
  for (let i = 0; i < list.length; i += 1) {
    const answer = check(list[i], i, list);
    if (answer) found = true;
    if (answer === true) break;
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
