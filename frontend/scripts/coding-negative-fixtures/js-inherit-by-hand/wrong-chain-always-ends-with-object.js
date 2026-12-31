// Wrong: stops at Object.prototype and always writes Object at the end
// Fails: returns an empty array when there is no prototype
// Fails: writes ? for a prototype without a constructor of its own
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
}

function chainOf(value) {
  const names = [];
  let prototype = value === null || value === undefined ? null : Object.getPrototypeOf(value);
  while (prototype !== null && prototype !== Object.prototype) {
    const maker = Object.hasOwn(prototype, 'constructor') ? prototype.constructor : undefined;
    names.push(typeof maker === 'function' && maker.name ? maker.name : '?');
    prototype = Object.getPrototypeOf(prototype);
  }
  names.push('Object');
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
