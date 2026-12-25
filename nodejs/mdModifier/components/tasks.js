const toMarkdown = require('../toMarkdown');

function modifyTasks(tasks) {
  return toMarkdown(tasks);
}

module.exports = modifyTasks;
