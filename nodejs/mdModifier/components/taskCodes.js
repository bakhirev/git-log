const toMarkdown = require('../toMarkdown');

function modifyTaskCodes(taskCodes) {
  return toMarkdown(taskCodes);
}

module.exports = modifyTaskCodes;
