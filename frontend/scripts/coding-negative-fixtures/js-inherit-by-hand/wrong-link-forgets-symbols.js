// Wrong: copies the descriptors of all names, but a symbol is no name
// Fails: keeps getters, setters, symbols and plain values
function linkToParent(Child, Parent) {
  const old = Child.prototype;
  Child.prototype = Object.create(Parent.prototype);
  for (const name of Object.getOwnPropertyNames(old)) {
    Object.defineProperty(Child.prototype, name, Object.getOwnPropertyDescriptor(old, name));
  }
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
