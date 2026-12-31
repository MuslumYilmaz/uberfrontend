// Wrong: leaves out a name that it already has, to hide a constructor that was inherited
// Fails: writes ? for a prototype without a constructor of its own
// Fails: follows the prototypes and not the constructors
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
}

function chainOf(value) {
  const names = new Set();
  let prototype = value === null || value === undefined ? null : Object.getPrototypeOf(value);
  while (prototype !== null) {
    const maker = prototype.constructor;
    names.add(typeof maker === 'function' && maker.name ? maker.name : '?');
    prototype = Object.getPrototypeOf(prototype);
  }
  return [...names];
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
