// Wrong: moves the methods with a value and no other setting, so nobody can replace them
// Fails: keeps the methods that the child had before the call
function linkToParent(Child, Parent) {
  const old = Child.prototype;
  const next = Object.create(Parent.prototype);
  for (const key of Reflect.ownKeys(old)) {
    const descriptor = Object.getOwnPropertyDescriptor(old, key);
    Object.defineProperty(next, key, typeof descriptor.value === 'function' ? { value: descriptor.value, enumerable: descriptor.enumerable, configurable: true } : descriptor);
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
