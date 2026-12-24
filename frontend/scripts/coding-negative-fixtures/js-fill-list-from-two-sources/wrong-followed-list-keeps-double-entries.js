// Wrong: checks every popular station against the row, but takes the followed list as it is.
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
  const row = [...(await api.getFollowedStations(userId))];
  if (row.length < count) {
    const { region } = await api.getUser(userId);
    for (const station of await api.getPopularStations(region)) {
      if (!row.some(({ id }) => id === station.id)) {
        row.push(station);
      }
    }
  }
  if (row.length < count) {
    throw new NotEnoughStationsError(count, row.length);
  }
  return row.slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
