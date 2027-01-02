// Wrong: uses Array.from with a function as its loop
// Fails: built-in methods such as some, find and forEach are not used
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
  let missing = n;
  Array.from(list, (item, index) => {
    if (missing > 0 && missing <= list.length - index && check(item, index, list)) missing -= 1;
  });
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
