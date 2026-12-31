// Right: the same with all descriptors at once, and the child gets a visible link to its parent
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
  Child.prototype.parent = Parent.prototype;
}

function chainOf(value) {
  if (value === null || value === undefined) return [];
  const prototype = Object.getPrototypeOf(value);
  if (prototype === null) return [];
  const own = new Map(Object.entries(Object.getOwnPropertyDescriptors(prototype)));
  const maker = own.get('constructor')?.value;
  return [(typeof maker === 'function' && maker.name) || '?', ...chainOf(prototype)];
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
