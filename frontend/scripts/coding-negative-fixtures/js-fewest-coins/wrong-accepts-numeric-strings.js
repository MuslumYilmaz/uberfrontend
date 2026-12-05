// Wrong: validates coins with Number(coin), so a numeric string such as '1' is accepted although the contract asks for integers.
// Fails: throws a TypeError for invalid coins
export default function fewestCoins(coins, amount) {
  if (!Array.isArray(coins) || coins.length === 0 || !coins.every((coin) => Number(coin) > 0 && Number.isInteger(Number(coin)))) {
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
