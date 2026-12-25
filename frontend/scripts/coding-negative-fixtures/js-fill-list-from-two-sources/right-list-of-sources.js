// Right: one loop over a list of functions, each of which loads one list.
class NotEnoughStationsError extends Error {
  constructor(wanted, found) {
    super(`Only ${found} of ${wanted} stations`);
    this.name = new.target.name;
    this.wanted = wanted;
    this.found = found;
  }
}

async function fillRow(userId, count, api) {
  // Every source is a function, so nothing is sent before its turn.
  const sources = [
    () => api.getFollowedStations(userId),
    async () => api.getPopularStations((await api.getUser(userId)).region),
  ];
  const ids = new Set();
  const row = [];
  for (const load of sources) {
    for (const station of await load()) {
      if (ids.has(station.id)) continue;
      ids.add(station.id);
      row.push(station);
      if (row.length === count) return row;
    }
  }
  throw new NotEnoughStationsError(count, row.length);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
