// Wrong: hides the methods of the parent, so that for...in shows only those of the child
// Fails: changes neither the parent nor another child
function linkToParent(Child, Parent) {
  for (const key of Object.keys(Parent.prototype)) Object.defineProperty(Parent.prototype, key, { enumerable: false });
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
}

function chainOf(value) {
  const names = [];
  if (value === null || value === undefined) return names;
  for (let proto = Object.getPrototypeOf(value); proto !== null; proto = Object.getPrototypeOf(proto)) {
    const maker = Object.hasOwn(proto, 'constructor') ? proto.constructor : undefined;
    names.push((typeof maker === 'function' && maker.name) || '?');
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
