// Right: old syntax: loops over indexes, an object whose keys hold the type and the text of an item, and positions for the ties.
function countItems(items) {
  var entries = Object.create(null);
  var list = [];
  for (var i = 0; i < items.length; i++) {
    var key = typeof items[i] + ':' + items[i];
    if (entries[key] === undefined) {
      entries[key] = { item: items[i], count: 0, position: i };
      list.push(entries[key]);
    }
    entries[key].count++;
  }
  list.sort(function (a, b) {
    if (a.count !== b.count) return b.count - a.count;
    return a.position - b.position;
  });
  var pairs = [];
  for (var j = 0; j < list.length; j++) {
    pairs.push([list[j].item, list[j].count]);
  }
  return pairs;
}

function mostCommonFirst(items) {
  var pairs = countItems(items);
  var result = [];
  for (var i = 0; i < pairs.length; i++) {
    for (var j = 0; j < pairs[i][1]; j++) {
      result.push(pairs[i][0]);
    }
  }
  return result;
}

const lostProperty = { countItems, mostCommonFirst };
export default lostProperty;
