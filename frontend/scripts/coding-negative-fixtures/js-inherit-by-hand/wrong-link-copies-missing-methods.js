// Wrong: copies the methods that the child does not have, so there is no link
// Fails: makes instanceof true for the child and all its parents
// Fails: finds a method that a parent gets later
// Fails: works when the prototype of the child was replaced
// Fails: shows the chain that linkToParent has made
function linkToParent(Child, Parent) {
  for (const name in Parent.prototype) {
    if (!(name in Child.prototype)) Child.prototype[name] = Parent.prototype[name];
  }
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
