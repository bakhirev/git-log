const toMarkdown = require('../toMarkdown');

function modifyTeam(team) {
  return toMarkdown(team);
}

module.exports = modifyTeam;
