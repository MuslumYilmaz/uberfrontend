// Right: no class, no private fields and no arrow functions, and a heap that joins two trees by recursion
function PriorityQueue(compare) {
  var root = null;
  var count = 0;

  // A leftist heap: the path down the right side is always the shortest one.
  function join(a, b) {
    if (a === null) return b;
    if (b === null) return a;
    if (compare(b.item, a.item) < 0) {
      var other = a;
      a = b;
      b = other;
    }
    a.right = join(a.right, b);
    if (a.left === null || a.left.path < a.right.path) {
      var left = a.left;
      a.left = a.right;
      a.right = left;
    }
    a.path = a.right === null ? 1 : a.right.path + 1;
    return a;
  }

  this.push = function (item) {
    root = join(root, { item: item, left: null, right: null, path: 1 });
    count += 1;
  };
  this.pop = function () {
    if (root === null) return undefined;
    var item = root.item;
    root = join(root.left, root.right);
    count -= 1;
    return item;
  };
  this.peek = function () {
    return root === null ? undefined : root.item;
  };
  Object.defineProperty(this, 'size', {
    get: function () {
      return count;
    },
  });
}

// Every minute stands in the queue only once, and count holds how many boats are back then.
function tripStarts(backAt, trips, closing) {
  var count = {};
  var minutes = new PriorityQueue(function (a, b) {
    return a - b;
  });
  function boatIsBack(minute) {
    if (count[minute] > 0) {
      count[minute] += 1;
    } else {
      count[minute] = 1;
      minutes.push(minute);
    }
  }
  for (var boat = 0; boat < backAt.length; boat += 1) boatIsBack(backAt[boat]);
  var starts = [];
  for (var visitor = 0; visitor < trips.length; visitor += 1) {
    var start = minutes.peek();
    if (start === undefined || start + trips[visitor] > closing) {
      starts[visitor] = null;
    } else {
      starts[visitor] = start;
      count[start] -= 1;
      if (count[start] === 0) minutes.pop();
      boatIsBack(start + trips[visitor]);
    }
  }
  return starts;
}

function cheapestCrew(people, count) {
  var order = people.slice().sort(function (a, b) {
    return a.lowestFee / a.skill - b.lowestFee / b.skill;
  });
  var crew = new PriorityQueue(function (a, b) {
    return b - a;
  });
  var points = 0;
  var lowest = null;
  for (var i = 0; i < order.length; i += 1) {
    var skill = order[i].skill;
    if (crew.size < count) {
      crew.push(skill);
      points += skill;
    } else if (skill < crew.peek()) {
      points += skill - crew.pop();
      crew.push(skill);
    }
    if (crew.size === count) {
      var total = (order[i].lowestFee / skill) * points;
      lowest = lowest === null ? total : Math.min(lowest, total);
    }
  }
  return lowest;
}

var lakeTown = { PriorityQueue: PriorityQueue, tripStarts: tripStarts, cheapestCrew: cheapestCrew };
export default lakeTown;
