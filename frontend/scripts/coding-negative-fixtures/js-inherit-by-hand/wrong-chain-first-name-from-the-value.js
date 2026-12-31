// Wrong: reads the first name from the value and the others from the prototypes
// Fails: takes no name from the value itself
// Fails: writes ? for a prototype without a constructor of its own
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
}

function chainOf(value) {
  if (value === null || value === undefined) return [];
  const names = [];
  let prototype = Object.getPrototypeOf(value);
  while (prototype !== null) {
    const holder = names.length === 0 ? value : prototype;
    const maker = names.length === 0 || Object.hasOwn(holder, 'constructor') ? holder.constructor : undefined;
    names.push(typeof maker === 'function' && maker.name ? maker.name : '?');
    prototype = Object.getPrototypeOf(prototype);
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
