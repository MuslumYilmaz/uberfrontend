// Wrong: for...in gives the index as a text and skips holes
// Fails: check gets the item, the index and the list
// Fails: check gets undefined for a hole in the list
function some(list, check) {
  for (const i in list) {
    const yes = check(list[i], i, list);
    if (yes) return true;
  }
  return false;
}

function every(list, check) {
  for (const i in list) {
    const yes = check(list[i], i, list);
    if (!yes) return false;
  }
  return true;
}

function none(list, check) {
  for (const i in list) {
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
  for (const i in list) {
    left -= 1;
    if (check(list[i], i, list)) missing -= 1;
    if (missing === 0 || missing > left) break;
  }
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
