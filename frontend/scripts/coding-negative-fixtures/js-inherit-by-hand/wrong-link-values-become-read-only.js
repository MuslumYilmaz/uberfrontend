// Wrong: the plain values of the child can no longer change
// Fails: keeps getters, setters, symbols and plain values
function linkToParent(Child, Parent) {
  const old = Child.prototype;
  const next = Object.create(Parent.prototype);
  for (const key of Reflect.ownKeys(old)) {
    const descriptor = Object.getOwnPropertyDescriptor(old, key);
    if ('value' in descriptor) descriptor.writable = typeof descriptor.value === 'function';
    Object.defineProperty(next, key, descriptor);
  }
  Object.defineProperty(next, 'constructor', {
    value: Child,
    writable: true,
    enumerable: false,
    configurable: true,
  });
  Child.prototype = next;
  Object.setPrototypeOf(Child, Parent);
}

function chainOf(value) {
  if (value === null || value === undefined) return [];
  const names = [];
  let p = Object.getPrototypeOf(value);
  while (p !== null) {
    const maker = Object.hasOwn(p, 'constructor') ? p.constructor : undefined;
    names.push(typeof maker === 'function' && maker.name ? maker.name : '?');
    p = Object.getPrototypeOf(p);
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
