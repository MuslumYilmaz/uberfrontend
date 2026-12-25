// Wrong: adds the popular stations to the array that api returned.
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
  const row = await api.getFollowedStations(userId);
  const unique = () => row.filter((station, index) => row.findIndex(({ id }) => id === station.id) === index);
  if (unique().length < count) {
    const { region } = await api.getUser(userId);
    row.push(...(await api.getPopularStations(region)));
  }
  const found = unique();
  if (found.length < count) {
    throw new NotEnoughStationsError(count, found.length);
  }
  return found.slice(0, count);
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
