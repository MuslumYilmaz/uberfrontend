// Wrong: takes the overall maximum minus the overall minimum, which sells before buying when the high comes first.
// Fails: finds the profit of the best single trade
// Fails: returns the buy and sell days of that trade
// Fails: returns 0 and null when no later day is higher
// Fails: sells only after buying
// Fails: picks the earliest days when profits tie
// Fails: handles decimal prices
// Fails: handles negative and very large prices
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
  let low = 0;
  let high = 0;
  for (let day = 1; day < prices.length; day++) {
    if (prices[day] < prices[low]) {
      low = day;
    }
    if (prices[day] > prices[high]) {
      high = day;
    }
  }
  const profit = prices[high] - prices[low];
  return profit > 0 ? { buy: low, sell: high, profit } : null;
}

function maxProfit(prices) {
  assertPrices(prices, 'maxProfit');
  const trade = bestTrade(prices);
  return trade === null ? 0 : trade.profit;
}

export default { maxProfit, bestTrade };
