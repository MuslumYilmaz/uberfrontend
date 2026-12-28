// Wrong: the code the exercise starts from.
// Fails: returns the node that holds the score
// Fails: returns null when the score is missing or the tree is empty
// Fails: finds 0, negative scores and scores with 15 digits
// Fails: reads at most 30 nodes of a tree with 1,023 nodes
// Fails: follows a chain of 1,000 nodes to its end
// Fails: puts every score back into its old place
// Fails: returns null for an empty list and one node for one score
// Fails: places a score that belongs several levels higher than the one before it
// Fails: keeps 0, negative scores and scores with 15 digits in their places
// Fails: makes a chain from a rising or a falling list of 1,000 scores
// Fails: leaves the saved list as it was
// Fails: rebuilds 200 generated trees
// Fails: returns the index that equals its score
// Fails: returns -1 when no score equals its index
// Fails: finds a match at the first or the last place
// Fails: returns one of the right indexes when several match
// Fails: reads at most 100 of 10,000 scores
// Fails: is right for 300 generated lists
// A node of the tree is { val, left, right }. A child that is missing is null.

function findNode(root, score) {
  // TODO: return the node that holds this score, or null when there is none.
  throw new Error('Not implemented');
}

function rebuildTree(saved) {
  // TODO: build the tree that was saved as this list, and return its root.
  throw new Error('Not implemented');
}

function matchingIndex(sorted) {
  // TODO: return an index whose score equals the index, or -1 when there is none.
  throw new Error('Not implemented');
}

// The tests take the three functions from here.
const searchTree = { findNode, rebuildTree, matchingIndex };
export default searchTree;
