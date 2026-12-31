// Wrong: looks the index up with indexOf, which finds the first of two equal items and never finds NaN or a hole
// Fails: check gets the item, the index and the list
// Fails: check gets undefined for a hole in the list
function some(list, check) {
  for (const item of list) {
    const yes = check(item, list.indexOf(item), list);
    if (yes) return true;
  }
  return false;
}

function every(list, check) {
  for (const item of list) {
    const yes = check(item, list.indexOf(item), list);
    if (!yes) return false;
  }
  return true;
}

function none(list, check) {
  for (const item of list) {
    const yes = check(item, list.indexOf(item), list);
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
  for (const item of list) {
    left -= 1;
    if (check(item, list.indexOf(item), list)) missing -= 1;
    if (missing === 0 || missing > left) break;
  }
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
