// Right: touches constructor only when it is missing or visible
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  if (!Object.getOwnPropertyNames(Child.prototype).includes('constructor') || Object.keys(Child.prototype).includes('constructor')) {
    Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
  }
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
