// Wrong: compares a station only with the one before it.
// Fails: puts a station into the row once when both lists hold it
// Fails: puts a station into the row once when one list holds it twice
// Fails: asks for popular stations when a double entry leaves a place free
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
    return stations.filter(({ id }, index) => id !== stations[index - 1]?.id);
  };

  let row = unique(await api.getFollowedStations(userId));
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
