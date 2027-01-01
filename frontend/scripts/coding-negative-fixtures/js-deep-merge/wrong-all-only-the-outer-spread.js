// Wrong: the spread takes the whole inner object of changes, and decide is never asked
// Fails: merges plain objects key by key, at every depth
// Fails: an empty new object keeps all keys of the old object
// Fails: the keys of base come first, then the new keys of changes
// Fails: merges objects that are 300 levels deep
// Fails: gets the old value, the new value and the path
// Fails: its answer goes into the result, also null, 0, false, an empty text and undefined
// Fails: is called once for each conflict, and for nothing else
// Fails: two lists or two dates are not equal, also when they look the same
// Fails: values of different types are not equal, and NaN equals only NaN
// Fails: gets the whole object when the other value is not an object
// Fails: is also asked when both have the key and one value is undefined
// Fails: every call gets a path of its own
// Fails: a key with a dot, a space or another sign is one item of the path
// Fails: can call deepMerge itself
// Fails: shares no object and no list with base and changes
// Fails: two calls give two results that share nothing
// Fails: is new too when both sides have the same object or the same list
// Fails: shares nothing with the value that decide returns
// Fails: one list can be the answer for two conflicts
// Fails: one object can stand in two places
// Fails: objects without a prototype are plain too
// Fails: two class objects, two maps or two dates are a conflict
// Fails: names such as constructor and toString are normal keys
// Fails: a key with the name __proto__ is left out
function deepMerge(base, changes) {
  return { ...base, ...changes };
}

export default deepMerge;
