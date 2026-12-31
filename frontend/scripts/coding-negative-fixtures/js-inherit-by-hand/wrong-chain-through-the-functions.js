// Wrong: follows the links of the functions, which ordinary functions do not have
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
  let maker = value === null || value === undefined ? undefined : Object.getPrototypeOf(value)?.constructor;
  while (typeof maker === 'function' && maker !== Function.prototype) {
    names.push(maker.name || '?');
    maker = Object.getPrototypeOf(maker);
  }
  if (names.length > 0 && names.at(-1) !== 'Object') names.push('Object');
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
