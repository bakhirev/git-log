const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyType(type) {
  return keepOnlyTotalInfo(type);
}

module.exports = modifyType;
