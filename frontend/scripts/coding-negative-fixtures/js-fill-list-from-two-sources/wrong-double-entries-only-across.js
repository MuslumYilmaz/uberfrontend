// Wrong: removes the popular stations that the user follows, but not a station that one list holds twice.
// Fails: puts a station into the row once when one list holds it twice
// Fails: keeps the first entry of an id and does not compare names
// Fails: asks for popular stations when a double entry leaves a place free
// Fails: rejects with a NotEnoughStationsError when there are too few different stations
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
  const followed = await api.getFollowedStations(userId);
  if (followed.length >= count) {
    return followed.slice(0, count);
  }
  const { region } = await api.getUser(userId);
  const popular = await api.getPopularStations(region);
  const ids = new Set(followed.map((station) => station.id));
  const row = [...followed, ...popular.filter((station) => !ids.has(station.id))];
  if (row.length < count) {
    throw new NotEnoughStationsError(count, row.length);
  }
  return row.slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
