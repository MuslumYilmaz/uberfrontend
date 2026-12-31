// Wrong: takes constructor over as it was: missing, or shown by for...in
// Fails: sets constructor to the child
// Fails: does not show constructor in a for...in loop
function linkToParent(Child, Parent) {
  Child.prototype = Object.create(Parent.prototype, Object.getOwnPropertyDescriptors(Child.prototype));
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
