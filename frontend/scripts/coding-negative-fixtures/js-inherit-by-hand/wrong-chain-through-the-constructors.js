// Wrong: goes from constructor to constructor.prototype, and needs a stop at Object to come to an end
// Fails: returns an empty array when there is no prototype
// Fails: takes no name from the value itself
// Fails: writes ? for a prototype without a constructor of its own
// Fails: writes ? when constructor is no function or has no name
// Fails: follows the prototypes and not the constructors
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
}

function chainOf(value) {
  const names = [];
  let maker = value?.constructor;
  while (typeof maker === 'function') {
    names.push(maker.name || '?');
    if (maker === Object) break;
    maker = Object.getPrototypeOf(maker.prototype)?.constructor;
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
