// Wrong: a new prototype without a constructor of its own, so the one of the parent is found
// Fails: sets constructor to the child
// Fails: shows the chain that linkToParent has made
function linkToParent(Child, Parent) {
  const { constructor, ...own } = Object.getOwnPropertyDescriptors(Child.prototype);
  Child.prototype = Object.create(Parent.prototype, own);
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
