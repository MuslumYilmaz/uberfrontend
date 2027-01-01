// Wrong: takes the items out of the list
// Fails: is true when check says yes for n items or more
// Fails: adds one for each yes, also when check returns a larger number
// Fails: check gets the item, the index and the list
// Fails: a truthy value means yes, and a falsy value means no
// Fails: the result is true or false, and never the value from check
// Fails: check gets undefined for a hole in the list
// Fails: items such as 0, null and an empty string count too
// Fails: the list stays as it is
// Fails: built-in methods such as some, find and forEach are not used
// Fails: a list can have 20,000 items
function some(list, check) {
  let i = -1;
  let item;
  while (list.length > 0) {
    item = list.shift();
    i += 1;
    const yes = check(item, i, list);
    if (yes) return true;
  }
  return false;
}

function every(list, check) {
  let i = -1;
  let item;
  while (list.length > 0) {
    item = list.shift();
    i += 1;
    const yes = check(item, i, list);
    if (!yes) return false;
  }
  return true;
}

function none(list, check) {
  let i = -1;
  let item;
  while (list.length > 0) {
    item = list.shift();
    i += 1;
    const yes = check(item, i, list);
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
  let i = -1;
  let item;
  let missing = n;
  let left = list.length;
  if (missing === 0 || missing > left) return missing === 0;
  while (list.length > 0) {
    item = list.shift();
    i += 1;
    left -= 1;
    if (check(item, i, list)) missing -= 1;
    if (missing === 0 || missing > left) break;
  }
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
