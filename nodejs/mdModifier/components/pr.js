const toMarkdown = require('../toMarkdown');

function modifyPr(pr) {
  return toMarkdown(pr);
}

module.exports = modifyPr;
