// Wrong: checks the popular stations against the followed ones, but not against each other.
// Fails: puts a station into the row once when one list holds it twice
// Fails: rejects with a NotEnoughStationsError when there are too few different stations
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
  const unique = (stations) => {
    const ids = new Set();
    return stations.filter(({ id }) => !ids.has(id) && ids.add(id));
  };

  let row = unique(await api.getFollowedStations(userId));
  if (row.length < count) {
    const { region } = await api.getUser(userId);
    const popular = await api.getPopularStations(region);
    row = [...row, ...popular.filter((station) => !row.some(({ id }) => id === station.id))];
  }
  if (row.length < count) {
    throw new NotEnoughStationsError(count, row.length);
  }
  return row.slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
