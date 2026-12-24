// Wrong: leaves the loop at a double entry instead of going on with the next station.
// Fails: puts a station into the row once when both lists hold it
// Fails: puts a station into the row once when one list holds it twice
// Fails: keeps the first entry of an id and does not compare names
// Fails: fills a row from the followed stations without another request
// Fails: asks for popular stations when a double entry leaves a place free
// Fails: says in the error how many stations were wanted and found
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
      if (row.size === count || row.has(station.id)) {
        return;
      }
      if (!row.has(station.id)) {
        row.set(station.id, station);
      }
    }
  };

  add(await api.getFollowedStations(userId));
  if (row.size < count) {
    const { region } = await api.getUser(userId);
    add(await api.getPopularStations(region));
  }
  if (row.size < count) {
    throw new NotEnoughStationsError(count, row.size);
  }
  return [...row.values()];
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
