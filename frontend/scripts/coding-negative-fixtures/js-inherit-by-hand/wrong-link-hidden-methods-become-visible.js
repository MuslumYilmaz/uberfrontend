// Wrong: copies getters with their descriptors, but assigns the methods and values, so for...in shows hidden ones too
// Fails: keeps getters, setters, symbols and plain values
function linkToParent(Child, Parent) {
  const old = Child.prototype;
  const next = Object.create(Parent.prototype);

  for (const key of Reflect.ownKeys(old)) {
    if (key === 'constructor') continue;
    const descriptor = Object.getOwnPropertyDescriptor(old, key);
    if ('value' in descriptor) {
      next[key] = descriptor.value;
    } else {
      Object.defineProperty(next, key, descriptor);
    }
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
  const names = [];
  if (value === null || value === undefined) return names;
  for (let proto = Object.getPrototypeOf(value); proto !== null; proto = Object.getPrototypeOf(proto)) {
    const maker = Object.hasOwn(proto, 'constructor') ? proto.constructor : undefined;
    names.push((typeof maker === 'function' && maker.name) || '?');
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
