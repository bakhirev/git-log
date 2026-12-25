const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyAbsence(absence) {
  return keepOnlyTotalInfo(absence);
}

module.exports = modifyAbsence;
