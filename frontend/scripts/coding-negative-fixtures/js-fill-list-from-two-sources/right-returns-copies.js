// Right: collects names by id in a Map and returns new station objects.
class NotEnoughStationsError extends Error {
  constructor(wanted, found, options) {
    super(`NotEnoughStations ${JSON.stringify({ wanted, found })}`, options);
    this.name = 'NotEnoughStationsError';
    this.details = { wanted, found };
    this.wanted = wanted;
    this.found = found;
  }
}

async function fillRow(userId, count, api) {
  const followed = await api.getFollowedStations(userId);
  const needed = new Set(followed.map(({ id }) => id)).size < count;
  const popular = needed ? await api.getPopularStations(await regionOf(userId, api)) : [];

  const names = followed.concat(popular).reduce(
    (found, { id, name }) => (found.has(id) ? found : found.set(id, name)),
    new Map(),
  );
  if (names.size < count) throw new NotEnoughStationsError(count, names.size);
  return Array.from(names, ([id, name]) => ({ id, name })).slice(0, count);
}

async function regionOf(userId, api) {
  const user = await api.getUser(userId);
  return user.region;
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
