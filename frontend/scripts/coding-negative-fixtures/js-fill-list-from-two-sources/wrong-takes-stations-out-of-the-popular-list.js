// Wrong: takes stations from the front of the popular list with shift.
// Fails: changes neither the lists nor the stations in them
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
    const popular = await api.getPopularStations(region);
    while (popular.length > 0 && row.size < count) {
      add([popular.shift()]);
    }
  }
  if (row.size < count) {
    throw new NotEnoughStationsError(count, row.size);
  }
  return [...row.values()];
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
