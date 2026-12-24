// Right: written from the page text alone: an array, a helper that adds one list, and a check after each list.
class NotEnoughStationsError extends Error {
  constructor(count, stations) {
    super(`The row needs ${count} stations, but there are only ${stations.length}.`);
    this.name = 'NotEnoughStationsError';
    this.wanted = count;
    this.found = stations.length;
  }
}

// Puts stations into the row until it is full. A station whose id is already there is skipped.
function addTo(row, stations, count) {
  for (const station of stations) {
    if (row.length === count) break;
    const isInRow = row.some((other) => other.id === station.id);
    if (!isInRow) row.push(station);
  }
}

async function fillRow(userId, count, api) {
  const row = [];

  const followed = await api.getFollowedStations(userId);
  addTo(row, followed, count);
  if (row.length === count) return row;

  const user = await api.getUser(userId);
  const popular = await api.getPopularStations(user.region);
  addTo(row, popular, count);
  if (row.length === count) return row;

  throw new NotEnoughStationsError(count, row);
}

// The tests take both from here.
const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
