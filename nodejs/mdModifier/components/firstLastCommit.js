const toMarkdown = require('../toMarkdown');

function modifyFirstLastCommit(firstLastCommit) {
  return toMarkdown(firstLastCommit);
}

module.exports = modifyFirstLastCommit;
