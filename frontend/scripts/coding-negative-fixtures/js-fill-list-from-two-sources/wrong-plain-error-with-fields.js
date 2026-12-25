// Wrong: gives a plain Error the right name and numbers, so it is no instance of the class.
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
    throw Object.assign(new Error('Not enough stations'), { name: 'NotEnoughStationsError', wanted: count, found: row.size });
  }
  return [...row.values()];
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
