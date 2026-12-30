// Wrong: it calls the function in every way, but it never compares a result.
// Fails: catch broken promise 1: some characters of the name are not encoded
// Fails: catch broken promise 2: fetch gets another signal
// Fails: catch broken promise 3: a good answer is asked for twice
// Fails: catch broken promise 3: a second request follows an error status
// Fails: catch broken promise 3: a second request follows a lost connection
// Fails: catch broken promise 4: a second call for the same district gives back the first list
// Fails: catch broken promise 5: a station that does not work is in the list
// Fails: catch broken promise 5: free counts the plugs in use too
// Fails: catch broken promise 6: a station without a free plug is missing
// Fails: catch broken promise 7: the stations stay in the order of the answer
// Fails: catch broken promise 7: the list is only turned round
// Fails: catch broken promise 7: the order is wrong for some numbers
// Fails: catch broken promise 8: an empty list becomes null
// Fails: catch broken promise 9: an error status is not noticed
// Fails: catch broken promise 9: the message does not contain the status
// Fails: catch broken promise 10: a lost connection looks like an empty list
// Fails: catch broken promise 10: a lost connection gives another error
export default function writeTests({ test, expect, fakeFetch, loadFreePlugs }) {
  const station = { name: 'Old Mill', working: true, plugs: 6, inUse: 4 };

  test('a good answer', async () => {
    await loadFreePlugs('Port & Quay', { fetch: fakeFetch({ status: 200, body: { stations: [station] } }) });
  });

  test('a bad answer', async () => {
    await loadFreePlugs('North', { fetch: fakeFetch({ status: 500, body: {} }) }).catch(() => {});
  });

  test('no connection', async () => {
    await loadFreePlugs('North', { fetch: fakeFetch(new Error('No connection')) }).catch(() => {});
  });
}
