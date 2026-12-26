// Right: a search tree that stays flat and knows the size of every subtree.
function busiestAddresses(lines) {
  const counts = new Map();
  let most = 0;
  for (const line of lines) {
    const address = line.split(' ')[1];
    const count = (counts.get(address) ?? 0) + 1;
    counts.set(address, count);
    most = Math.max(most, count);
  }

  const busiest = [];
  for (const [address, count] of counts) {
    if (count === most) {
      busiest.push(address);
    }
  }
  return busiest.sort();
}

function balancedPieces(steps) {
  let balance = 0;
  let pieces = 0;
  for (const step of steps) {
    balance += step === 'F' ? 1 : -1;
    if (balance === 0) {
      pieces++;
    }
  }
  return pieces;
}

function pairsOutOfOrder(heights) {
  let root = null;
  let made = 0;
  let pairs = 0;
  const size = (node) => (node ? node.size : 0);
  const update = (node) => {
    node.size = node.count + size(node.left) + size(node.right);
    return node;
  };
  const rotate = (node, side, other) => {
    const child = node[side];
    node[side] = child[other];
    child[other] = update(node);
    return update(child);
  };
  const insert = (node, height) => {
    if (!node) {
      return { height, priority: Math.imul(++made, 0x9e3779b1), count: 1, size: 1, left: null, right: null };
    }
    if (height === node.height) {
      pairs += size(node.right);
      node.count++;
    } else if (height < node.height) {
      pairs += node.count + size(node.right);
      node.left = insert(node.left, height);
      if (node.left.priority < node.priority) return rotate(node, 'left', 'right');
    } else {
      node.right = insert(node.right, height);
      if (node.right.priority < node.priority) return rotate(node, 'right', 'left');
    }
    return update(node);
  };
  for (const height of heights) root = insert(root, height);
  return pairs;
}

const counting = { busiestAddresses, balancedPieces, pairsOutOfOrder };
export default counting;
