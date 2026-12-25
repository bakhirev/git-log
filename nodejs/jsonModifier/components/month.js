const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyMonth(month) {
  return keepOnlyTotalInfo(month);
}

module.exports = modifyMonth;
