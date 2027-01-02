// Wrong: the counter is this.count, and an inner call changes it too
// Fails: check can call the same function again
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
  this.count = 0;
  for (let i = 0; i < list.length; i += 1) {
    if (this.count >= n || n - this.count > list.length - i) break;
    if (check(list[i], i, list)) this.count += 1;
  }
  return this.count >= n;
}

const listHelpers = { some, every, none, negate, atLeast };
export default listHelpers;
