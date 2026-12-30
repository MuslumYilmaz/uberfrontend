// Wrong: its own stand-in never answers, so none of its five tests ends.
// Fails: all pass with the right function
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
// Fails: all pass with a second right function
// Fails: all pass when each one runs alone
export default function writeTests({ test, expect, loadFreePlugs }) {
  const fetch = () => new Promise(() => {});
  for (const district of ['North', 'South', 'East', 'West', 'Centre']) {
    test(`asks for ${district}`, async () => {
      expect(await loadFreePlugs(district, { fetch })).toEqual([]);
    });
  }
}
