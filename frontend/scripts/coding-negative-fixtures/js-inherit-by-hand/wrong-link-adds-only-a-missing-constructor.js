// Wrong: adds constructor when it is missing, and leaves a visible one as it is
// Fails: does not show constructor in a for...in loop
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  if (!Object.hasOwn(Child.prototype, 'constructor')) {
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
