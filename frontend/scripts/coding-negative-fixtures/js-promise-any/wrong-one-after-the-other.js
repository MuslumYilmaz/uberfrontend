// Wrong: awaits the inputs one after the other, so nothing handles a rejection that comes after the first fulfillment.
// Fails: does not hang when a sparse array also contains a rejection
export default async function promiseAny(iterable) {
  const errors = [];
  for (const item of iterable) {
    try {
      return await item;
    } catch (reason) {
      errors.push(reason);
    }
  }
  throw new AggregateError(errors, 'All promises were rejected');
}
