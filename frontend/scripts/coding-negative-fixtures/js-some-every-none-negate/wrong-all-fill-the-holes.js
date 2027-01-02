// Wrong: writes undefined into the holes of the list
// Fails: the list stays as it is
function some(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    if (!(i in list)) list[i] = undefined;
  }
  for (let i = 0; i < list.length; i += 1) {
    const yes = check(list[i], i, list);
    if (yes) return true;
  }
  return false;
}

function every(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    if (!(i in list)) list[i] = undefined;
  }
  for (let i = 0; i < list.length; i += 1) {
    const yes = check(list[i], i, list);
    if (!yes) return false;
  }
  return true;
}

function none(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    if (!(i in list)) list[i] = undefined;
  }
  for (let i = 0; i < list.length; i += 1) {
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
  for (let i = 0; i < list.length; i += 1) {
    if (!(i in list)) list[i] = undefined;
  }
  let missing = n;
  let left = list.length;
  if (missing === 0 || missing > left) return missing === 0;
  for (let i = 0; i < list.length; i += 1) {
    left -= 1;
    if (check(list[i], i, list)) missing -= 1;
    if (missing === 0 || missing > left) break;
  }
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
