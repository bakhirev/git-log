const toMarkdown = require('../toMarkdown');

function modifyScoring(scoring) {
  return toMarkdown(scoring);
}

module.exports = modifyScoring;
