// Wrong: rejects also when there are exactly as many stations as wanted.
// Fails: puts followed stations first and fills the row with popular ones
// Fails: returns exactly count stations, however long the lists are
// Fails: puts a station into the row once when both lists hold it
// Fails: puts a station into the row once when one list holds it twice
// Fails: keeps the first entry of an id and does not compare names
// Fails: asks for popular stations when a double entry leaves a place free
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
    row = unique([...row, ...popular]);
  }
  if (row.length <= count) {
    throw new NotEnoughStationsError(count, row.length);
  }
  return row.slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
