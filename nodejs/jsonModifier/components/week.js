const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyWeek(week) {
  return keepOnlyTotalInfo(week);
}

module.exports = modifyWeek;
