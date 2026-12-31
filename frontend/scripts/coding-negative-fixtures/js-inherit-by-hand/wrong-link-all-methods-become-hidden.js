// Wrong: hides all methods of the child from for...in, as a class does
// Fails: keeps the methods that the child had before the call
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  for (const key of Reflect.ownKeys(Child.prototype)) {
    const descriptor = Object.getOwnPropertyDescriptor(Child.prototype, key);
    if (typeof descriptor.value === 'function') {
      Object.defineProperty(Child.prototype, key, { enumerable: false });
    }
  }
  Object.defineProperty(Child.prototype, 'constructor', {
    value: Child,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}

function chainOf(value) {
  const names = [];
  if (value === null || value === undefined) return names;
  let proto = Object.getPrototypeOf(value);
  while (proto !== null) {
    const maker = Object.hasOwn(proto, 'constructor') ? proto.constructor : null;
    names.push(typeof maker === 'function' && typeof maker.name === 'string' && maker.name ? maker.name : '?');
    proto = Object.getPrototypeOf(proto);
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
