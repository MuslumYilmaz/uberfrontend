// Wrong: check gets a copy as its third argument
// Fails: check gets the item, the index and the list
function some(list, check) {
  const copy = [...list];
  for (let i = 0; i < list.length; i += 1) {
    const yes = check(copy[i], i, copy);
    if (yes) return true;
  }
  return false;
}

function every(list, check) {
  const copy = [...list];
  for (let i = 0; i < list.length; i += 1) {
    const yes = check(copy[i], i, copy);
    if (!yes) return false;
  }
  return true;
}

function none(list, check) {
  const copy = [...list];
  for (let i = 0; i < list.length; i += 1) {
    const yes = check(copy[i], i, copy);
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
  const copy = [...list];
  let missing = n;
  let left = list.length;
  if (missing === 0 || missing > left) return missing === 0;
  for (let i = 0; i < list.length; i += 1) {
    left -= 1;
    if (check(copy[i], i, copy)) missing -= 1;
    if (missing === 0 || missing > left) break;
  }
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
