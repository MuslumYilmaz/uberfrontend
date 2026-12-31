// Wrong: links the functions only when the child has no properties of its own, and copies them otherwise
// Fails: keeps the properties of the child function
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
  if (Object.keys(Child).length === 0) {
    Object.setPrototypeOf(Child, Parent);
  } else {
    for (const key of Object.keys(Parent)) {
      if (!Object.hasOwn(Child, key)) Child[key] = Parent[key];
    }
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
