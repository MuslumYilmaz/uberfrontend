// Right: an object whose functions call each other with this
const listHelpers = {
  some(list, check) {
    for (let i = 0; i < list.length; i += 1) {
      if (check(list[i], i, list)) return true;
    }
    return false;
  },
  every(list, check) {
    return !this.some(list, this.negate(check));
  },
  none(list, check) {
    return !this.some(list, check);
  },
  negate(check) {
    return function (...args) {
      return !check.call(this, ...args);
    };
  },
  atLeast(list, n, check) {
    let found = 0;
    for (let i = 0; found < n && found + list.length - i >= n; i += 1) {
      if (check(list[i], i, list)) found += 1;
    }
    return found >= n;
  },
};
export default listHelpers;
