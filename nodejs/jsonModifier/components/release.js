const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

// TODO: fixme, all null
function modifyRelease(release) {
  return keepOnlyTotalInfo(release);
}

module.exports = modifyRelease;
