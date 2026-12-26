// Right: var, function and plain loops only.
var searchTree = {
  findNode: function (root, score) {
    var node = root;
    while (node) {
      if (score === node.val) return node;
      if (score < node.val) node = node.left;
      else node = node.right;
    }
    return null;
  },
  rebuildTree: function (saved) {
    var place = 0;
    function build(limit) {
      if (place >= saved.length || saved[place] > limit) return null;
      var made = { val: saved[place++], left: null, right: null };
      made.left = build(made.val);
      made.right = build(limit);
      return made;
    }
    return build(Number.MAX_VALUE);
  },
  matchingIndex: function (sorted) {
    var from = 0;
    var to = sorted.length - 1;
    var middle;
    while (from <= to) {
      middle = from + parseInt((to - from) / 2, 10);
      if (sorted[middle] > middle) to = middle - 1;
      else if (sorted[middle] < middle) from = middle + 1;
      else return middle;
    }
    return -1;
  },
};

export default searchTree;
