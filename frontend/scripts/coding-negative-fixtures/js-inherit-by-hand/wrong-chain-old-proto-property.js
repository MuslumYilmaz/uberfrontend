// Wrong: reads __proto__, which is missing when a chain does not end at Object
// Fails: writes ? for a prototype without a constructor of its own
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
}

function chainOf(value) {
  const names = [];
  let prototype = value === null || value === undefined ? null : value.__proto__;
  while (prototype) {
    const maker = Object.hasOwn(prototype, 'constructor') ? prototype.constructor : undefined;
    names.push(typeof maker === 'function' && maker.name ? maker.name : '?');
    prototype = prototype.__proto__;
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
