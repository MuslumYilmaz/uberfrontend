// Wrong: cuts the followed list with splice when it is too long.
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
  const followed = await api.getFollowedStations(userId);
  const row = new Map();
  for (const station of followed) {
    if (!row.has(station.id)) {
      row.set(station.id, station);
    }
  }
  if (row.size === followed.length && row.size >= count) {
    followed.splice(count);
    return [...followed];
  }
  if (row.size < count) {
    const { region } = await api.getUser(userId);
    for (const station of await api.getPopularStations(region)) {
      if (!row.has(station.id)) {
        row.set(station.id, station);
      }
    }
  }
  if (row.size < count) {
    throw new NotEnoughStationsError(count, row.size);
  }
  return [...row.values()].slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
