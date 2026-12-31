// Wrong: takes the constructor of a replaced prototype away and sets no new one
// Fails: sets constructor to the child
function linkToParent(Child, Parent) {
  const proto = Child.prototype;
  Object.setPrototypeOf(proto, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);

  const isMissing = !Object.prototype.hasOwnProperty.call(proto, 'constructor');
  // A visible constructor must not show up in loops.
  if (Object.prototype.propertyIsEnumerable.call(proto, 'constructor')) {
    delete proto.constructor;
  }
  if (isMissing) {
    Object.defineProperty(proto, 'constructor', {
      value: Child,
      writable: true,
      enumerable: false,
      configurable: true,
    });
  }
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
