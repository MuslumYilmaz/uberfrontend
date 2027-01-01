// Wrong: compares with a list of falsy values that has no 0n
// Fails: a truthy value means yes, and a falsy value means no
const isYes = (value) => ![false, 0, '', null, undefined].includes(value) && !Number.isNaN(value);

function some(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    const yes = isYes(check(list[i], i, list));
    if (yes) return true;
  }
  return false;
}

function every(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    const yes = isYes(check(list[i], i, list));
    if (!yes) return false;
  }
  return true;
}

function none(list, check) {
  for (let i = 0; i < list.length; i += 1) {
    const yes = isYes(check(list[i], i, list));
    if (yes) return false;
  }
  return true;
}

function negate(check) {
  return function (...args) {
    return !isYes(check.apply(this, args));
  };
}

function atLeast(list, n, check) {
  let missing = n;
  let left = list.length;
  if (missing === 0 || missing > left) return missing === 0;
  for (let i = 0; i < list.length; i += 1) {
    left -= 1;
    if (isYes(check(list[i], i, list))) missing -= 1;
    if (missing === 0 || missing > left) break;
  }
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
