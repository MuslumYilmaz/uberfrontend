// Right: reads each list with its iterator and returns a frozen row of frozen copies.
class NotEnoughStationsError extends Error {
  constructor(wanted, found) {
    super();
    this.name = 'NotEnoughStationsError';
    this.message = `${found}/${wanted}`;
    this.wanted = wanted;
    this.found = found;
  }
}

// Calls take() for one station after the other until take() returns false or the list ends.
async function readFrom(answer, take) {
  const iterator = (await answer)[Symbol.iterator]();
  let step = iterator.next();
  while (!step.done && take(step.value)) {
    step = iterator.next();
  }
}

async function fillRow(userId, count, api) {
  const row = [];
  const take = (station) => {
    if (!row.find(({ id }) => id === station.id)) row.push(Object.freeze({ ...station }));
    return row.length < count;
  };

  await readFrom(api.getFollowedStations(userId), take);
  if (row.length < count) {
    await readFrom(api.getUser(userId).then(({ region }) => api.getPopularStations(region)), take);
  }
  if (row.length < count) {
    return Promise.reject(new NotEnoughStationsError(count, row.length));
  }
  return Object.freeze(row);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
