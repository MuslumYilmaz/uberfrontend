// Right: an empty function in between, and every property is moved with its descriptor
function linkToParent(Child, Parent) {
  const old = Child.prototype;
  function Between() {}
  Between.prototype = Parent.prototype;
  Child.prototype = new Between();
  for (const key of Reflect.ownKeys(old)) {
    Object.defineProperty(Child.prototype, key, Object.getOwnPropertyDescriptor(old, key));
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
