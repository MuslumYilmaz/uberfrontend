// Wrong: makes the child the parent of the parent
// Fails: lets a child use the methods of its parents
// Fails: makes instanceof true for the child and all its parents
// Fails: finds a method that a parent gets later
// Fails: keeps the methods that the child had before the call
// Fails: keeps getters, setters, symbols and plain values
// Fails: works when the prototype of the child was replaced
// Fails: lets a child read the properties of the parent function
// Fails: keeps the properties of the child function
// Fails: changes neither the parent nor another child
// Fails: shows the chain that linkToParent has made
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Parent.prototype, Child.prototype);
  Object.setPrototypeOf(Parent, Child);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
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
