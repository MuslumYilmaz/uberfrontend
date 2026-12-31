// Right: constructor is hidden and can be written, but it cannot be deleted
function linkToParent(Child, Parent) {
  Object.setPrototypeOf(Child.prototype, Parent.prototype);
  Object.setPrototypeOf(Child, Parent);
  Object.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false });
}

function* prototypesAbove(value) {
  if (value === null || value === undefined) return;
  for (let next = Object.getPrototypeOf(value); next !== null; next = Object.getPrototypeOf(next)) yield next;
}

function chainOf(value) {
  return Array.from(prototypesAbove(value), (prototype) => {
    if (!Object.hasOwn(prototype, 'constructor')) return '?';
    const { constructor } = prototype;
    return (typeof constructor === 'function' && constructor.name) || '?';
  });
}

const inheritance = { linkToParent, chainOf };
export default inheritance;
