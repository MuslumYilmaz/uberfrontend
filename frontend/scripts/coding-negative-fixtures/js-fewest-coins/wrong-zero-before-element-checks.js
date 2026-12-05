// Wrong: checks that coins is a non-empty array, answers 0 for an amount of 0, and only then checks the elements, so fewestCoins([0, 1], 0) returns 0 instead of throwing.
// Fails: throws a TypeError for invalid coins
export default function fewestCoins(coins, amount) {
  if (!Array.isArray(coins) || coins.length === 0) {
    throw new TypeError('fewestCoins expects a non-empty array');
  }
  if (amount === 0) {
    return 0;
  }
  if (!coins.every((coin) => Number.isInteger(coin) && coin > 0)) {
    throw new TypeError('fewestCoins expects positive integer coins');
  }
  if (!Number.isInteger(amount) || amount < 0) {
    throw new TypeError('fewestCoins expects a non-negative integer amount');
  }
  const best = new Array(amount + 1).fill(Infinity);
  best[0] = 0;
  for (let total = 1; total <= amount; total++) {
    for (const coin of coins) {
      if (coin <= total && best[total - coin] + 1 < best[total]) {
        best[total] = best[total - coin] + 1;
      }
    }
  }
  return best[amount] === Infinity ? -1 : best[amount];
}
