// Wrong: reports the length of both lists as found.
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
  const followed = await api.getFollowedStations(userId);
  let popular = [];
  const row = new Map();
  const add = (stations) => stations.forEach((station) => row.has(station.id) || row.set(station.id, station));
  add(followed);
  if (row.size < count) {
    const { region } = await api.getUser(userId);
    popular = await api.getPopularStations(region);
    add(popular);
  }
  if (row.size < count) {
    throw new NotEnoughStationsError(count, followed.length + popular.length);
  }
  return [...row.values()].slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
