// Wrong: returns all followed stations when there are more than count.
// Fails: returns exactly count stations, however long the lists are
class NotEnoughStationsError extends Error {
  constructor(wanted, found) {
    super(`Not enough stations: ${found} of ${wanted}`);
    this.name = 'NotEnoughStationsError';
    this.wanted = wanted;
    this.found = found;
  }
}

async function fillRow(userId, count, api) {
  const unique = (stations) => {
    const ids = new Set();
    return stations.filter(({ id }) => !ids.has(id) && ids.add(id));
  };

  const followed = unique(await api.getFollowedStations(userId));
  if (followed.length >= count) {
    return followed;
  }
  const { region } = await api.getUser(userId);
  const row = unique([...followed, ...(await api.getPopularStations(region))]);
  if (row.length < count) {
    throw new NotEnoughStationsError(count, row.length);
  }
  return row.slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
