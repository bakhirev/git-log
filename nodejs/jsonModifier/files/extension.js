const keepOnlyTotalInfo = require('../keepOnlyTotalInfo');

function modifyExtension(extension) {
  return keepOnlyTotalInfo(extension);
}

module.exports = modifyExtension;
