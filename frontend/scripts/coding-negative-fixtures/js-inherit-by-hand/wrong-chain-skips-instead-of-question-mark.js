// Wrong: leaves a prototype out when it has no name
// Fails: writes ? for a prototype without a constructor of its own
// Fails: writes ? when constructor is no function or has no name
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
}

function chainOf(value) {
  const names = [];
  let prototype = value === null || value === undefined ? null : Object.getPrototypeOf(value);
  while (prototype !== null) {
    const maker = Object.hasOwn(prototype, 'constructor') ? prototype.constructor : undefined;
    if (typeof maker === 'function' && maker.name) names.push(maker.name);
    prototype = Object.getPrototypeOf(prototype);
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
