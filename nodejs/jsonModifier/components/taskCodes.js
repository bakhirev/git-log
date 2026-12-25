const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyTaskCodes(taskCodes) {
  return keepOnlyTotalInfo(taskCodes);
}

module.exports = modifyTaskCodes;
