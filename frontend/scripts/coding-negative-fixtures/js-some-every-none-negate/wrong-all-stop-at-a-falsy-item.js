// Wrong: the loop ends at the first falsy item
// Fails: a number from check ends the search like true or false
// Fails: check gets undefined for a hole in the list
// Fails: items such as 0, null and an empty string count too
// Fails: check can call the same function again
function some(list, check) {
  for (let i = 0; list[i]; i += 1) {
    const yes = check(list[i], i, list);
    if (yes) return true;
  }
  return false;
}

function every(list, check) {
  for (let i = 0; list[i]; i += 1) {
    const yes = check(list[i], i, list);
    if (!yes) return false;
  }
  return true;
}

function none(list, check) {
  for (let i = 0; list[i]; i += 1) {
    const yes = check(list[i], i, list);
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
  for (let i = 0; list[i]; i += 1) {
    left -= 1;
    if (check(list[i], i, list)) missing -= 1;
    if (missing === 0 || missing > left) break;
  }
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
