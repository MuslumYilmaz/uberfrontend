// Right: an async generator hands out the stations and a loop takes them (approach 2).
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
    if (!row.has(station.id)) {
      row.set(station.id, station);
    }
    if (row.size === count) {
      return [...row.values()];
    }
  }
  throw new NotEnoughStationsError(count, row.size);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
