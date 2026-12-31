// Right: uses Reflect, returns the child, and one function calls another one with this
const inheritance = {
  linkToParent(Child, Parent) {
    Reflect.setPrototypeOf(Child.prototype, Parent.prototype);
    Reflect.setPrototypeOf(Child, Parent);
    Reflect.defineProperty(Child.prototype, 'constructor', { value: Child, writable: true, enumerable: false, configurable: true });
    return Child;
  },
  chainOf(value) {
    return value === null || value === undefined ? [] : this.above(Object(value));
  },
  above(object) {
    const prototype = Reflect.getPrototypeOf(object);
    if (prototype === null) return [];
    const found = Object.prototype.hasOwnProperty.call(prototype, 'constructor') && prototype.constructor;
    const name = typeof found === 'function' ? found.name : '';
    return [name || '?'].concat(this.above(prototype));
  },
};
export default inheritance;
