const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyTeam(team) {
  return keepOnlyTotalInfo(team);
}

module.exports = modifyTeam;
