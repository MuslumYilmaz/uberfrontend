// Wrong: links the two functions only when the parent already has properties of its own
// Fails: lets a child read the properties of the parent function
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);

  let hasProperties = false;
  for (const key in Parent) hasProperties = true;
  if (hasProperties) Object.setPrototypeOf(Child, Parent);

  Object.defineProperty(Child.prototype, 'constructor', {
    value: Child,
    writable: true,
    enumerable: false,
    configurable: true,
  });
}

function chainOf(value) {
  if (value === null || value === undefined) return [];
  const names = [];
  let p = Object.getPrototypeOf(value);
  while (p !== null) {
    const maker = Object.hasOwn(p, 'constructor') ? p.constructor : undefined;
    names.push(typeof maker === 'function' && maker.name ? maker.name : '?');
    p = Object.getPrototypeOf(p);
  }
  return names;
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
