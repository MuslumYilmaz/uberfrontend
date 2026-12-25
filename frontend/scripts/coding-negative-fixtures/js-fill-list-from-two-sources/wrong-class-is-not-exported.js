// Wrong: exports only the function, so nobody else can use the class.
// Fails: rejects with a NotEnoughStationsError when there are too few different stations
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

const stationRow = { fillRow };
export default stationRow;
