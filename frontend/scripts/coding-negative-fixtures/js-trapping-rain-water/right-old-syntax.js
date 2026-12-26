// Right: the same idea with `var` and a function expression.
var waterAfterRain = function (heights) {
  var highestRight = [];
  var water = 0;
  var highest = 0;
  var i;
  for (i = heights.length - 1; i >= 0; i--) {
    if (heights[i] > highest) highest = heights[i];
    highestRight[i] = highest;
  }
  highest = 0;
  for (i = 0; i < heights.length; i++) {
    if (heights[i] > highest) highest = heights[i];
    water += (highest < highestRight[i] ? highest : highestRight[i]) - heights[i];
  }
  return water;
};
export default waterAfterRain;
