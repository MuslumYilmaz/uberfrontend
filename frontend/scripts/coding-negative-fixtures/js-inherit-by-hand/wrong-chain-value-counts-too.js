// Wrong: begins with the value itself when it has a constructor of its own
// Fails: returns an empty array when there is no prototype
// Fails: takes no name from the value itself
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
}

function chainOf(value) {
  const names = [];
  let current = value === null || value === undefined ? null : value;
  while (current !== null) {
    const maker = Object.hasOwn(current, 'constructor') ? current.constructor : undefined;
    if (current !== value || maker !== undefined) {
      names.push(typeof maker === 'function' && maker.name ? maker.name : '?');
    }
    current = Object.getPrototypeOf(current);
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
