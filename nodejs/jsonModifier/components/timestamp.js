const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyTimestamp(timestamp) {
  return keepOnlyTotalInfo(timestamp);
}

module.exports = modifyTimestamp;
