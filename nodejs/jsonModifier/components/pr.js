const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyPr(pr) {
  return keepOnlyTotalInfo(pr);
}

module.exports = modifyPr;
