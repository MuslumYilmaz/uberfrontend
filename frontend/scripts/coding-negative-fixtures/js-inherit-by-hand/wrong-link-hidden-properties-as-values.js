// Wrong: copies the descriptors of visible properties, but reads the hidden ones
// Fails: keeps getters, setters, symbols and plain values
function linkToParent(Child, Parent) {
  const old = Child.prototype;
  const next = Object.create(Parent.prototype);
  for (const key of Reflect.ownKeys(old)) {
    const descriptor = Object.getOwnPropertyDescriptor(old, key);
    if (descriptor.enumerable) Object.defineProperty(next, key, descriptor);
    else Object.defineProperty(next, key, { value: old[key], writable: true, enumerable: false, configurable: true });
  }
  Child.prototype = next;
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
