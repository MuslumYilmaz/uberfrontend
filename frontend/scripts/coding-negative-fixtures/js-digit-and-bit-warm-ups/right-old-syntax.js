// Right: plain loops and var, without any newer syntax. It measures every row of lit lamps and counts those of length 1.
function singleLamps(lamps) {
  var line = lamps.toString(2) + '0';
  var count = 0;
  var start = 0;
  for (var i = 0; i < line.length; i++) {
    if (line.charAt(i) === '0') {
      if (i - start === 1) {
        count++;
      }
      start = i + 1;
    }
  }
  return count;
}

function digitToTakeDown(boardNumber, magnets) {
  var text = String(boardNumber);
  var best = -1;
  var fewest = 100;
  for (var i = 0; i < text.length; i++) {
    var digit = text.charAt(i);
    var has;
    if (digit == 1) {
      has = 5;
    } else if (digit == 7) {
      has = 7;
    } else if (digit == 4) {
      has = 9;
    } else if (digit == 8) {
      has = 13;
    } else if (digit % 3 == 0 && digit != 3) {
      has = 12;
    } else {
      has = 11;
    }
    if (has >= magnets && has < fewest) {
      best = i;
      fewest = has;
    }
  }
  return best == -1 ? null : parseInt(text.charAt(best), 10);
}

function wiresToRemove(size) {
  var best = 1;
  var twos = 1;
  while (twos <= size) {
    var cable = twos;
    while (cable <= size) {
      if (cable > best) {
        best = cable;
      }
      cable = cable * 11;
    }
    twos = twos * 2;
  }
  return size - best;
}

function counterShows(start, steps) {
  var shown = start;
  for (var i = 0; i <= steps.length; i++) {
    shown = shown % 100;
    if (shown < 0) {
      shown = shown + 100;
    }
    if (i < steps.length) {
      var sign = steps[i].charAt(0);
      var number = parseInt(steps[i].substr(1), 10);
      if (sign === 'x') {
        shown = shown * number;
      } else if (sign === '-') {
        shown = shown - number;
      } else {
        shown = shown + number;
      }
    }
  }
  return shown;
}

var stageCrew = { singleLamps: singleLamps, digitToTakeDown: digitToTakeDown, wiresToRemove: wiresToRemove, counterShows: counterShows };
export default stageCrew;
