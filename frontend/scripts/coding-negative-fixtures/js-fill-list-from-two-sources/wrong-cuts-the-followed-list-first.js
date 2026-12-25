// Wrong: cuts the followed list to count entries and removes double entries afterwards, so it asks for more although the list held enough.
// Fails: puts a station into the row once when one list holds it twice
// Fails: fills a row from the followed stations without another request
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

  let row = unique((await api.getFollowedStations(userId)).slice(0, count));
  if (row.length < count) {
    const { region } = await api.getUser(userId);
    const popular = await api.getPopularStations(region);
    row = unique([...row, ...popular]);
  }
  if (row.length < count) {
    throw new NotEnoughStationsError(count, row.length);
  }
  return row.slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
