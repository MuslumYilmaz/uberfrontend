// Right: the breadth-first approach, a level per coin used, with a seen array so each total is queued once.
export default function fewestCoins(coins, amount) {
  if (!Array.isArray(coins) || coins.length === 0 || !coins.every((coin) => Number.isInteger(coin) && coin > 0)) {
    throw new TypeError('fewestCoins expects a non-empty array of positive integers');
  }
  if (!Number.isInteger(amount) || amount < 0) {
    throw new TypeError('fewestCoins expects a non-negative integer amount');
  }
  if (amount === 0) {
    return 0;
  }
  const seen = new Uint8Array(amount + 1);
  seen[0] = 1;
  let frontier = [0];
  for (let used = 1; frontier.length > 0; used++) {
    const next = [];
    for (const total of frontier) {
      for (const coin of coins) {
        const reached = total + coin;
        if (reached === amount) {
          return used;
        }
        if (reached < amount && !seen[reached]) {
          seen[reached] = 1;
          next.push(reached);
        }
      }
    }
    frontier = next;
  }
  return -1;
}
