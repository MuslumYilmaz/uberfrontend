// Wrong: copies the methods of the parent over those of the child
// Fails: makes instanceof true for the child and all its parents
// Fails: finds a method that a parent gets later
// Fails: keeps the methods that the child had before the call
// Fails: works when the prototype of the child was replaced
// Fails: shows the chain that linkToParent has made
function linkToParent(Child, Parent) {
  Object.assign(Child.prototype, Parent.prototype);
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
