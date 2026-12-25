const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyTasks(tasks) {
  return keepOnlyTotalInfo(tasks).map((task) => {
    task.commits = task.commits.length;
    return task;
  });
}

module.exports = modifyTasks;
