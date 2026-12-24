// Right: filters repeated ids out of a new array and cuts it. The error sets its name as a class field.
class NotEnoughStationsError extends Error {
  name = 'NotEnoughStationsError';

  constructor(wanted, found) {
    super(`Wanted ${wanted} stations, found ${found}`);
    Object.assign(this, { wanted, found });
  }
}

const withoutRepeats = (stations) => {
  const ids = stations.map((station) => station.id);
  return stations.filter((station, index) => ids.indexOf(station.id) === index);
};

const fillRow = async (userId, count, api) => {
  const followed = withoutRepeats(await api.getFollowedStations(userId));
  if (followed.length >= count) return followed.slice(0, count);

  const user = await api.getUser(userId);
  const popular = await api.getPopularStations(user.region);
  const all = withoutRepeats([...followed, ...popular]);
  if (all.length < count) throw new NotEnoughStationsError(count, all.length);
  return all.slice(0, count);
};

export default { fillRow, NotEnoughStationsError };
