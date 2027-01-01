// Wrong: adds the number that check returned
// Fails: adds one for each yes, also when check returns a larger number
// Fails: a truthy value means yes, and a falsy value means no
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
  let count = 0;
  for (let i = 0; i < list.length && count < n && count + list.length - i >= n; i += 1) {
    count += Number(check(list[i], i, list));
  }
  return count >= n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
