const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyFirstLastCommit(firstLastCommit) {
  return keepOnlyTotalInfo(firstLastCommit);
}

module.exports = modifyFirstLastCommit;
