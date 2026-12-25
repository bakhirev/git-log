const toMarkdown = require('../toMarkdown');

function modifyTimestamp(timestamp) {
  return toMarkdown(timestamp);
}

module.exports = modifyTimestamp;
