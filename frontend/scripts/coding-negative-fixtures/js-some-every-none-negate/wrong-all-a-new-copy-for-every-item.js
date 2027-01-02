// Wrong: copies the whole list again for every item that check is asked about.
// Fails: a list can have 20,000 items

function some(list, check) {
  for (let i = 0; i < list.length; i++) {
    const item = [...list][i];
    if (check(item, i, list)) return true;
  }
  return false;
}

function every(list, check) {
  for (let i = 0; i < list.length; i++) {
    const item = [...list][i];
    if (!check(item, i, list)) return false;
  }
  return true;
}

function none(list, check) {
  return !some(list, check);
}

function negate(check) {
  return function (...args) {
    return !check.apply(this, args);
  };
}

function atLeast(list, n, check) {
  let missing = n;
  for (let i = 0; missing > 0 && missing <= list.length - i; i++) {
    const item = list.slice()[i];
    if (check(item, i, list)) missing--;
  }
  return missing === 0;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
