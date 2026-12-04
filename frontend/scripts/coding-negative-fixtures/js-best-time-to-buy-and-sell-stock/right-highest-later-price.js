// Right: for each buy day, the highest later price (earliest index on ties) found with a suffix scan, then the earliest buy day with the largest profit.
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
  const highestLaterDay = new Array(prices.length).fill(-1);
  let highDay = -1;
  for (let day = prices.length - 1; day >= 0; day--) {
    highestLaterDay[day] = highDay;
    if (highDay === -1 || prices[day] >= prices[highDay]) {
      highDay = day;
    }
  }
  let best = null;
  for (let buy = 0; buy < prices.length; buy++) {
    const sell = highestLaterDay[buy];
    if (sell === -1) {
      continue;
    }
    const profit = prices[sell] - prices[buy];
    if (profit > 0 && (best === null || profit > best.profit)) {
      best = { buy, sell, profit };
    }
  }
  return best;
}

function maxProfit(prices) {
  assertPrices(prices, 'maxProfit');
  const trade = bestTrade(prices);
  return trade === null ? 0 : trade.profit;
}

export default { maxProfit, bestTrade };
