// Wrong: validates from day 1 onwards, so a bad first price such as [NaN, 1] or [null] is not rejected.
// Fails: throws a TypeError for input that is not an array of finite numbers
function assertPrices(prices, name) {
  if (!Array.isArray(prices)) {
    throw new TypeError(`${name} expects an array of prices`);
  }
  for (let day = 1; day < prices.length; day++) {
    const price = prices[day];
    if (typeof price !== 'number' || !Number.isFinite(price)) {
      throw new TypeError(`${name} expects every price to be a finite number`);
    }
  }
}

function maxProfit(prices) {
  assertPrices(prices, 'maxProfit');
  let lowest = Infinity;
  let best = 0;
  for (const price of prices) {
    if (price < lowest) {
      lowest = price;
    } else if (price - lowest > best) {
      best = price - lowest;
    }
  }
  return best;
}

function bestTrade(prices) {
  assertPrices(prices, 'bestTrade');
  let lowest = Infinity;
  let lowestDay = -1;
  const best = { buy: 0, sell: 0, profit: 0 };
  for (let day = 0; day < prices.length; day++) {
    const price = prices[day];
    if (price < lowest) {
      lowest = price;
      lowestDay = day;
      continue;
    }
    const profit = price - lowest;
    if (profit > best.profit) {
      best.buy = lowestDay;
      best.sell = day;
      best.profit = profit;
    }
  }
  return best.profit > 0 ? best : null;
}

const stock = { maxProfit, bestTrade };
export default stock;
