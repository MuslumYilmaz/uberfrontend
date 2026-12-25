// Wrong: runs an async function inside new Promise and rejects only for too few stations, so a failed request leaves the promise pending.
// Fails: rejects with exactly what a failed request rejected with
class NotEnoughStationsError extends Error {
  constructor(wanted, found) {
    super(`Not enough stations: ${found} of ${wanted}`);
    this.name = 'NotEnoughStationsError';
    this.wanted = wanted;
    this.found = found;
  }
}

async function fillRow(userId, count, api) {
  return new Promise(async (resolve, reject) => {
    const row = new Map();
    const add = (stations) => stations.forEach((station) => row.has(station.id) || row.set(station.id, station));
    add(await api.getFollowedStations(userId));
    if (row.size < count) {
      const { region } = await api.getUser(userId);
      add(await api.getPopularStations(region));
    }
    if (row.size < count) {
      reject(new NotEnoughStationsError(count, row.size));
    } else {
      resolve([...row.values()].slice(0, count));
    }
  });
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
