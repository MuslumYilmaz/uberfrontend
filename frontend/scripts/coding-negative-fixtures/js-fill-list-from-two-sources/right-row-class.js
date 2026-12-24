// Right: a class for the row, methods taken out of api, and an error that extends RangeError and has getters.
class NotEnoughStationsError extends RangeError {
  #wanted;
  #found;

  constructor(wanted, found) {
    super(`${wanted - found} stations are missing`);
    this.#wanted = wanted;
    this.#found = found;
  }

  get wanted() {
    return this.#wanted;
  }

  get found() {
    return this.#found;
  }
}
NotEnoughStationsError.prototype.name = 'NotEnoughStationsError';

class Row {
  #count;
  #byId = new Map();

  constructor(count) {
    this.#count = count;
  }

  get isFull() {
    return this.#byId.size >= this.#count;
  }

  add(stations) {
    for (const station of stations) {
      if (!this.isFull && !this.#byId.has(station.id)) this.#byId.set(station.id, station);
    }
    return this;
  }

  toArray() {
    if (!this.isFull) throw new NotEnoughStationsError(this.#count, this.#byId.size);
    return Array.from(this.#byId.values());
  }
}

async function fillRow(userId, count, { getFollowedStations, getUser, getPopularStations }) {
  const row = new Row(count).add(await getFollowedStations(userId));
  if (row.isFull) return row.toArray();
  const { region } = await getUser(userId);
  return row.add(await getPopularStations(region)).toArray();
}

const stationRow = { fillRow, NotEnoughStationsError };
export default stationRow;
