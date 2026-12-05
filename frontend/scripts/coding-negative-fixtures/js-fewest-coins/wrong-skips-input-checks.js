// Wrong: skips the input checks, so an empty coin set or a negative amount comes back as -1 instead of a TypeError.
// Fails: throws a TypeError for invalid coins
// Fails: throws a TypeError for an invalid amount
export default function fewestCoins(coins, amount) {
  if (!Array.isArray(coins) || !Number.isInteger(amount) || amount < 0) {
    return -1;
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
