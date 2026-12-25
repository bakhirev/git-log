const toMarkdown = require('../toMarkdown');

function modifyMonth(month) {
  return toMarkdown(month);
}

module.exports = modifyMonth;
