// Wrong: takes the largest coin that fits as often as possible. It happens to work for coin sets like [1, 2, 5], but not for [1, 3, 4] and 6, and it reports -1 for reachable amounts such as 6249 with [186, 419, 83, 408].
// Fails: finds the true minimum for tricky coin sets
// Fails: agrees with an exhaustive search on small cases
// Fails: gives correct results for large amounts
export default function fewestCoins(coins, amount) {
  if (!Array.isArray(coins) || coins.length === 0 || !coins.every((coin) => Number.isInteger(coin) && coin > 0)) {
    throw new TypeError('fewestCoins expects a non-empty array of positive integers');
  }
  if (!Number.isInteger(amount) || amount < 0) {
    throw new TypeError('fewestCoins expects a non-negative integer amount');
  }
  const sorted = [...coins].sort((a, b) => b - a);
  let left = amount;
  let used = 0;
  for (const coin of sorted) {
    const take = Math.floor(left / coin);
    used += take;
    left -= take * coin;
  }
  return left === 0 ? used : -1;
}
