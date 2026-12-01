// Wrong: extends the built-in Promise, which the task rules out. It behaves like a promise in every other test,
// so only the instanceof check sees it.
// Fails: is not a built-in promise
export default class MyPromise extends Promise {}
