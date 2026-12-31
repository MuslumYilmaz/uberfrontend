// Wrong: the way of old libraries: an empty function in between, and the methods of the child are gone
// Fails: keeps the methods that the child had before the call
// Fails: keeps getters, setters, symbols and plain values
// Fails: works when the prototype of the child was replaced
function linkToParent(Child, Parent) {
  function Between() {}
  Between.prototype = Parent.prototype;
  Child.prototype = new Between();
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
