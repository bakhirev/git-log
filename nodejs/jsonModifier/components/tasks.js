const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyTasks(tasks) {
  return keepOnlyTotalInfo(tasks);
}

module.exports = modifyTasks;
