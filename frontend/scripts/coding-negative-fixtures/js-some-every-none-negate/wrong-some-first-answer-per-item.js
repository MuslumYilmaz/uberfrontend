// Wrong: remembers the answer for each item, so the second of two equal items is not asked
// Fails: check gets the item, the index and the list
// Fails: items such as 0, null and an empty string count too
// Fails: a list can have 20,000 items
function some(list, check) {
  const answers = new Map();
  for (let i = 0; i < list.length; i += 1) {
    if (!answers.has(list[i])) answers.set(list[i], check(list[i], i, list));
    if (answers.get(list[i])) return true;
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
  let found = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (found >= n || found + list.length - i < n) break;
    if (check(list[i], i, list)) found += 1;
  }
  return found >= n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
