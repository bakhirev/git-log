const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyScoring(scoring) {
  return keepOnlyTotalInfo(scoring);
}

module.exports = modifyScoring;
