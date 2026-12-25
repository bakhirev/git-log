const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyRelease(release) {
  return keepOnlyTotalInfo(release);
}

module.exports = modifyRelease;
