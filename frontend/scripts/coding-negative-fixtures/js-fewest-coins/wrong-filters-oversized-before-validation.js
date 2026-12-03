// Wrong: drops the coins larger than the amount before validating, so an invalid oversized coin such as 100.5 or '100' is never rejected.
// Fails: throws a TypeError for invalid coins
export default function fewestCoins(coins, amount) {
  if (Array.isArray(coins)) {
    coins = coins.filter((coin) => coin <= amount || amount === 0);
  }
  if (!Array.isArray(coins) || coins.length === 0 || !coins.every((coin) => Number.isInteger(coin) && coin > 0)) {
    throw new TypeError('fewestCoins expects a non-empty array of positive integers');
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
