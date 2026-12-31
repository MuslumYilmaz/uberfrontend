// Wrong: copies the methods of the child as plain values: getters and hidden methods get lost
// Fails: keeps getters, setters, symbols and plain values
function linkToParent(Child, Parent) {
  Child.prototype = Object.assign(Object.create(Parent.prototype), Child.prototype);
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
