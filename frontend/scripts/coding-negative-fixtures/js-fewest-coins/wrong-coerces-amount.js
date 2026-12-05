// Wrong: coerces the amount with Number() before checking it, so null, true, [5] and '' are accepted instead of throwing a TypeError.
// Fails: throws a TypeError for an invalid amount
export default function fewestCoins(coins, amount) {
  if (!Array.isArray(coins) || coins.length === 0 || !coins.every((coin) => Number.isInteger(coin) && coin > 0)) {
    throw new TypeError('fewestCoins expects a non-empty array of positive integers');
  }
  amount = Number(amount);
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
