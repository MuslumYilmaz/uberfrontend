// Wrong: every call fills the same array again, so earlier answers change
// Fails: returns the names from the nearest prototype up to the top
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', {
    value: Child,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}

const names = [];

function chainOf(value) {
  names.length = 0;
  if (value === null || value === undefined) return names;
  let proto = Object.getPrototypeOf(value);
  while (proto !== null) {
    const maker = Object.prototype.hasOwnProperty.call(proto, 'constructor') ? proto.constructor : undefined;
    names.push(typeof maker === 'function' && maker.name ? maker.name : '?');
    proto = Object.getPrototypeOf(proto);
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
