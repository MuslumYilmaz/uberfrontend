// Wrong: hides the methods of a prototype that was replaced
// Fails: works when the prototype of the child was replaced
function linkToParent(Child, Parent) {
  const proto = Child.prototype;
  const isHandWritten =
    !Object.prototype.hasOwnProperty.call(proto, 'constructor') ||
    Object.prototype.propertyIsEnumerable.call(proto, 'constructor');
  if (isHandWritten) {
    // Make it look like the prototype of a class.
    for (const key of Object.keys(proto)) {
      Object.defineProperty(proto, key, { enumerable: false });
    }
  }
  Object.setPrototypeOf(proto, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(proto, 'constructor', {
    value: Child,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}

function chainOf(value) {
  const names = [];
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
