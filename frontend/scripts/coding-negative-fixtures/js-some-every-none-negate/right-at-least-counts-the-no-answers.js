// Right: stops at one no too many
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
  let yes = 0;
  let no = 0;
  while (yes < n && no <= list.length - n) {
    const index = yes + no;
    if (check(list[index], index, list)) yes += 1;
    else no += 1;
  }
  return yes >= n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
