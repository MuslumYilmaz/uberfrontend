// Right: old syntax: var, for loops, new Promise and an error class made with a constructor function.
function NotEnoughStationsError(wanted, found) {
  this.message = 'Not enough stations';
  this.stack = new Error().stack;
  this.wanted = wanted;
  this.found = found;
}
NotEnoughStationsError.prototype = Object.create(Error.prototype, {
  constructor: { value: NotEnoughStationsError },
  name: { value: 'NotEnoughStationsError' },
});

function fillRow(userId, count, api) {
  return new Promise(function (resolve, reject) {
    var row = [];
    var taken = Object.create(null);

    function add(list) {
      for (var i = 0; i < list.length && row.length < count; i += 1) {
        if (taken[list[i].id]) continue;
        taken[list[i].id] = true;
        row.push(list[i]);
      }
      return row.length === count;
    }

    api.getFollowedStations(userId).then(function (followed) {
      if (add(followed)) return resolve(row);
      return api.getUser(userId).then(function (user) {
        return api.getPopularStations(user.region);
      }).then(function (popular) {
        if (add(popular)) resolve(row);
        else reject(new NotEnoughStationsError(count, row.length));
      });
    }).catch(reject);
  });
}

const stationRow = { fillRow: fillRow, NotEnoughStationsError: NotEnoughStationsError };
export default stationRow;
