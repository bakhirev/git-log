const toMarkdown = require('../toMarkdown');

function modifyAbsence(absence) {
  return toMarkdown(absence);
}

module.exports = modifyAbsence;
