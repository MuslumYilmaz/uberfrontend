// Wrong: writes a new field into the stations that api returned.
// Fails: keeps the first entry of an id and does not compare names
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

  const followed = await api.getFollowedStations(userId);
  followed.forEach((station) => {
    station.followed = true;
  });
  add(followed);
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
