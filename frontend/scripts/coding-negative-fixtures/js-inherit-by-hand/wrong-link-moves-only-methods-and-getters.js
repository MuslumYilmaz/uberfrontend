// Wrong: forgets a plain value on the prototype of the child
// Fails: keeps getters, setters, symbols and plain values
function linkToParent(Child, Parent) {
  const old = Child.prototype;
  const next = Object.create(Parent.prototype);
  for (const key of Reflect.ownKeys(old)) {
    const descriptor = Object.getOwnPropertyDescriptor(old, key);
    if (typeof descriptor.value === 'function' || descriptor.get || descriptor.set) Object.defineProperty(next, key, descriptor);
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
