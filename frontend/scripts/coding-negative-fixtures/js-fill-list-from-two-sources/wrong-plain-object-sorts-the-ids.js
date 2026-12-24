// Wrong: collects the stations in a plain object, so the numeric ids come out in ascending order.
// Fails: puts followed stations first and fills the row with popular ones
// Fails: returns exactly count stations, however long the lists are
// Fails: puts a station into the row once when both lists hold it
// Fails: puts a station into the row once when one list holds it twice
// Fails: keeps the first entry of an id and does not compare names
// Fails: asks for popular stations when a double entry leaves a place free
class NotEnoughStationsError extends Error {
  constructor(wanted, found) {
    super(`Not enough stations: ${found} of ${wanted}`);
    this.name = 'NotEnoughStationsError';
    this.wanted = wanted;
    this.found = found;
  }
}

async function fillRow(userId, count, api) {
  const row = {};
  const add = (stations) => {
    for (const station of stations) {
      row[station.id] ??= station;
    }
  };

  add(await api.getFollowedStations(userId));
  if (Object.keys(row).length < count) {
    const { region } = await api.getUser(userId);
    add(await api.getPopularStations(region));
  }
  const found = Object.keys(row).length;
  if (found < count) {
    throw new NotEnoughStationsError(count, found);
  }
  return Object.values(row).slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
