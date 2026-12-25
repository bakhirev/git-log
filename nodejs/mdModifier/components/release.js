const toMarkdown = require('../toMarkdown');

function modifyRelease(release) {
  return toMarkdown(release);
}

module.exports = modifyRelease;
