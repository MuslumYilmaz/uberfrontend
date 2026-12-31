// Wrong: the child and the parent share one prototype object
// Fails: makes instanceof true for the child and all its parents
// Fails: keeps the methods that the child had before the call
// Fails: keeps getters, setters, symbols and plain values
// Fails: works when the prototype of the child was replaced
// Fails: sets constructor to the child
// Fails: changes neither the parent nor another child
// Fails: shows the chain that linkToParent has made
function linkToParent(Child, Parent) {
  Child.prototype = Parent.prototype;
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
