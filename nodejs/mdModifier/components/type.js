const toMarkdown = require('../toMarkdown');

function modifyType(type) {
  return toMarkdown(type);
}

module.exports = modifyType;
