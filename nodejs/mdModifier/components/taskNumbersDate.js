const toMarkdown = require('../toMarkdown');

function modifyTaskNumbersDate(taskNumbersDate) {
  return toMarkdown(taskNumbersDate);
}

module.exports = modifyTaskNumbersDate;
