// Wrong: puts the methods of both into one new object
// Fails: makes instanceof true for the child and all its parents
// Fails: finds a method that a parent gets later
// Fails: keeps getters, setters, symbols and plain values
// Fails: works when the prototype of the child was replaced
// Fails: shows the chain that linkToParent has made
function linkToParent(Child, Parent) {
  Child.prototype = { ...Parent.prototype, ...Child.prototype };
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
  Object.setPrototypeOf(Child, Parent);
}

function chainOf(value) {
  const names = [];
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
