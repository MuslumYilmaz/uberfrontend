// Wrong: passes an Error on, but turns any other value that a request rejected with into a new Error.
// Fails: rejects with exactly what a failed request rejected with
class NotEnoughStationsError extends Error {
  constructor(wanted, found) {
    super(`Not enough stations: ${found} of ${wanted}`);
    this.name = 'NotEnoughStationsError';
    this.wanted = wanted;
    this.found = found;
  }
}

async function fillRow(userId, count, api) {
  const row = new Map();
  const add = (stations) => {
    for (const station of stations) {
      if (row.size === count) {
        return;
      }
      if (!row.has(station.id)) {
        row.set(station.id, station);
      }
    }
  };

  const send = (request) => request.catch((reason) => {
    throw reason instanceof Error ? reason : new Error(String(reason));
  });
  add(await send(api.getFollowedStations(userId)));
  if (row.size < count) {
    const { region } = await send(api.getUser(userId));
    add(await send(api.getPopularStations(region)));
  }
  if (row.size < count) {
    throw new NotEnoughStationsError(count, row.size);
  }
  return [...row.values()];
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
