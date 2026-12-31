// Wrong: keeps what the child had, but runs the parent, so the prototype holds its data
// Fails: runs neither function and puts no data on the prototype
function linkToParent(Child, Parent) {
  const own = Object.getOwnPropertyDescriptors(Child.prototype);
  Child.prototype = Object.defineProperties(new Parent(), own);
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
