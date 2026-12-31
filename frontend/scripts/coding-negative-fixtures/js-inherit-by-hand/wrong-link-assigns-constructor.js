// Wrong: assigns constructor on a new prototype, so for...in shows it
// Fails: does not show constructor in a for...in loop
function linkToParent(Child, Parent) {
  const { constructor, ...own } = Object.getOwnPropertyDescriptors(Child.prototype);
  Child.prototype = Object.create(Parent.prototype, own);
  Child.prototype.constructor = Child;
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
