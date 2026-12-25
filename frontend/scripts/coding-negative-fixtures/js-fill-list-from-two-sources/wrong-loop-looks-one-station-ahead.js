// Wrong: checks at the start of the loop whether the row is full, so the generator has to find one more station first.
// Fails: puts followed stations first and fills the row with popular ones
// Fails: puts a station into the row once when both lists hold it
// Fails: puts a station into the row once when one list holds it twice
// Fails: keeps the first entry of an id and does not compare names
// Fails: fills a row from the followed stations without another request
// Fails: asks for popular stations when a double entry leaves a place free
class NotEnoughStationsError extends Error {
  constructor(wanted, found) {
    super(`Not enough stations: ${found} of ${wanted}`);
    this.name = 'NotEnoughStationsError';
    this.wanted = wanted;
    this.found = found;
  }
}

// Hands out one station after the other.
async function* stationsFor(userId, api) {
  yield* await api.getFollowedStations(userId);
  // The code from here on runs only when somebody asks for one more station.
  const { region } = await api.getUser(userId);
  yield* await api.getPopularStations(region);
}

async function fillRow(userId, count, api) {
  const row = new Map();
  for await (const station of stationsFor(userId, api)) {
    if (row.size === count) {
      return [...row.values()];
    }
    if (!row.has(station.id)) {
      row.set(station.id, station);
    }
  }
  throw new NotEnoughStationsError(count, row.size);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
