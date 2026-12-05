// Wrong: sorts the prices in place to read the minimum and maximum, which changes the input and ignores the day order.
// Fails: finds the profit of the best single trade
// Fails: returns the buy and sell days of that trade
// Fails: returns 0 and null when no later day is higher
// Fails: sells only after buying
// Fails: picks the earliest days when profits tie
// Fails: handles decimal prices
// Fails: handles negative and very large prices
// Fails: leaves the prices array unchanged
// Fails: handles one hundred thousand prices
// Fails: agrees with a brute-force model on generated inputs
function assertPrices(prices, name) {
  if (!Array.isArray(prices)) {
    throw new TypeError(`${name} expects an array of prices`);
  }
  for (const price of prices) {
    if (typeof price !== 'number' || !Number.isFinite(price)) {
      throw new TypeError(`${name} expects every price to be a finite number`);
    }
  }
}

function bestTrade(prices) {
  assertPrices(prices, 'bestTrade');
  if (prices.length < 2) {
    return null;
  }
  const lowDay = prices.indexOf(Math.min(...prices));
  const highDay = prices.indexOf(Math.max(...prices));
  prices.sort((a, b) => a - b);
  const profit = prices[prices.length - 1] - prices[0];
  return profit > 0 ? { buy: lowDay, sell: highDay, profit } : null;
}

function maxProfit(prices) {
  assertPrices(prices, 'maxProfit');
  const trade = bestTrade(prices);
  return trade === null ? 0 : trade.profit;
}

export default { maxProfit, bestTrade };
