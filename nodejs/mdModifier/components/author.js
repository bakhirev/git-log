const toMarkdown = require('../toMarkdown');

function modifyAuthor(author) {
  return toMarkdown(author);
}

module.exports = modifyAuthor;
