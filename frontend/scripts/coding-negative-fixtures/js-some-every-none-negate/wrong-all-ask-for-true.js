// Wrong: only the value true is a yes
// Fails: adds one for each yes, also when check returns a larger number
// Fails: a truthy value means yes, and a falsy value means no
// Fails: the result is true or false, and never the value from check
// Fails: a number from check ends the search like true or false
function some(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    const yes = check(list[i], i, list) === true;
    if (yes) return true;
  }
  return false;
}

function every(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    const yes = check(list[i], i, list) === true;
    if (!yes) return false;
  }
  return true;
}

function none(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    const yes = check(list[i], i, list) === true;
    if (yes) return false;
  }
  return true;
}

function negate(check) {
  return function (...args) {
    return !check.apply(this, args);
  };
}

function atLeast(list, n, check) {
  let missing = n;
  let left = list.length;
  if (missing === 0 || missing > left) return missing === 0;
  for (let i = 0; i < list.length; i += 1) {
    left -= 1;
    if (check(list[i], i, list) === true) missing -= 1;
    if (missing === 0 || missing > left) break;
  }
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
