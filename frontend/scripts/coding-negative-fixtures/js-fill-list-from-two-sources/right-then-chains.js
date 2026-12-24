// Right: then chains without async and await, and a getter for the name of the error.
class NotEnoughStationsError extends Error {
  constructor(wanted, found) {
    super('The row cannot be filled');
    this.wanted = wanted;
    this.found = found;
  }

  get name() {
    return 'NotEnoughStationsError';
  }
}

function addTo(row, stations, count) {
  stations.forEach((station) => {
    const known = row.some((other) => other.id === station.id);
    if (!known && row.length < count) row.push(station);
  });
  return row;
}

function fillRow(userId, count, api) {
  return api.getFollowedStations(userId).then((followed) => {
    const row = addTo([], followed, count);
    if (row.length === count) return row;
    return api
      .getUser(userId)
      .then((user) => api.getPopularStations(user.region))
      .then((popular) => {
        addTo(row, popular, count);
        if (row.length < count) return Promise.reject(new NotEnoughStationsError(count, row.length));
        return row;
      });
  });
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
