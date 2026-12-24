// Wrong: adds the lengths of the lists to find out whether there are enough, so double entries can hide that the row is short.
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
  const followed = await api.getFollowedStations(userId);
  const row = new Map();
  const add = (stations) => stations.forEach((station) => row.has(station.id) || row.set(station.id, station));
  add(followed);
  if (row.size < count) {
    const { region } = await api.getUser(userId);
    const popular = await api.getPopularStations(region);
    add(popular);
    if (followed.length + popular.length < count) {
      throw new NotEnoughStationsError(count, row.size);
    }
  }
  return [...row.values()].slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
