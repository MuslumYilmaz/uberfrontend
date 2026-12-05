// Right: top-down recursion with a memo map, counting from the amount down to 0; amounts in the thousands stay fast because each total is solved once.
export default function fewestCoins(coins, amount) {
  if (!Array.isArray(coins) || coins.length === 0 || !coins.every((coin) => Number.isInteger(coin) && coin > 0)) {
    throw new TypeError('fewestCoins expects a non-empty array of positive integers');
  }
  if (!Number.isInteger(amount) || amount < 0) {
    throw new TypeError('fewestCoins expects a non-negative integer amount');
  }
  const memo = new Map([[0, 0]]);
  const solve = (total) => {
    if (memo.has(total)) return memo.get(total);
    let best = Infinity;
    for (const coin of coins) {
      if (coin <= total) {
        const below = solve(total - coin);
        if (below + 1 < best) best = below + 1;
      }
    }
    memo.set(total, best);
    return best;
  };
  const result = solve(amount);
  return result === Infinity ? -1 : result;
}
