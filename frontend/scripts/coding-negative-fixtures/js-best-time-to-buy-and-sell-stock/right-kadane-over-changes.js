// Right: the largest-sum run of daily changes.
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
  let start = 0;
  let running = 0;
  const best = { buy: 0, sell: 0, profit: 0 };
  for (let day = 1; day < prices.length; day++) {
    running += prices[day] - prices[day - 1];
    if (running < 0) {
      running = 0;
      start = day;
    } else if (running > best.profit) {
      best.buy = start;
      best.sell = day;
      best.profit = running;
    }
  }
  return best.profit > 0 ? best : null;
}

function maxProfit(prices) {
  assertPrices(prices, 'maxProfit');
  const trade = bestTrade(prices);
  return trade === null ? 0 : trade.profit;
}

const stock = { maxProfit, bestTrade };
export default stock;
