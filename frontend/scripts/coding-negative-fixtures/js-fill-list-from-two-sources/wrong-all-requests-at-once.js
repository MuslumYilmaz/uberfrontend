// Wrong: starts the requests for the user and the popular stations together with the first one.
// Fails: fills a row from the followed stations without another request
class NotEnoughStationsError extends Error {
  constructor(wanted, found) {
    super(`Not enough stations: ${found} of ${wanted}`);
    this.name = 'NotEnoughStationsError';
    this.wanted = wanted;
    this.found = found;
  }
}

async function fillRow(userId, count, api) {
  const [followed, popular] = await Promise.all([
    api.getFollowedStations(userId),
    api.getUser(userId).then(({ region }) => api.getPopularStations(region)),
  ]);
  const row = new Map();
  for (const station of [...followed, ...popular]) {
    if (!row.has(station.id)) {
      row.set(station.id, station);
    }
  }
  if (row.size < count) {
    throw new NotEnoughStationsError(count, row.size);
  }
  return [...row.values()].slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
