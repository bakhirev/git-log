const toMarkdown = require('../toMarkdown');

function modifyWeek(week) {
  return toMarkdown(week);
}

module.exports = modifyWeek;
