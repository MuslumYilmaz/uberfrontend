// Wrong: keeps the names of the last call
// Fails: returns the names from the nearest prototype up to the top
// Fails: reads the chain of arrays, functions and simple values
// Fails: returns an empty array when there is no prototype
// Fails: takes no name from the value itself
// Fails: writes ? for a prototype without a constructor of its own
// Fails: writes ? when constructor is no function or has no name
// Fails: follows the prototypes and not the constructors
// Fails: shows the chain that linkToParent has made
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
}

const names = [];
function chainOf(value) {
  let prototype = value === null || value === undefined ? null : Object.getPrototypeOf(value);
  while (prototype !== null) {
    const maker = Object.hasOwn(prototype, 'constructor') ? prototype.constructor : undefined;
    names.push(typeof maker === 'function' && maker.name ? maker.name : '?');
    prototype = Object.getPrototypeOf(prototype);
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
