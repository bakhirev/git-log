const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyTaskNumbersDate(taskNumbersDate) {
  return keepOnlyTotalInfo(taskNumbersDate);
}

module.exports = modifyTaskNumbersDate;
