// Wrong: a 0 does not count, but only the value false can end the loop early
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
  if (n === 0) return true;
  if (n > list.length) return false;
  let yes = 0;
  let no = 0;
  for (let i = 0; i < list.length; i += 1) {
    const answer = check(list[i], i, list);
    if (answer) yes += 1;
    if (answer === false) no += 1;
    if (yes === n) return true;
    if (no > list.length - n) return false;
  }
  return false;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
