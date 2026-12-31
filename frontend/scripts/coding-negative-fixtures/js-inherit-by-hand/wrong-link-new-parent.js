// Wrong: runs the parent to make the prototype of the child, and loses what the child had
// Fails: keeps the methods that the child had before the call
// Fails: keeps getters, setters, symbols and plain values
// Fails: works when the prototype of the child was replaced
// Fails: runs neither function and puts no data on the prototype
function linkToParent(Child, Parent) {
  Child.prototype = new Parent();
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
